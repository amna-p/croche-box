"use client";

import { useState, useEffect, useCallback, useId, useRef } from "react";
import Link from "next/link";
import ImageCropModal from "@/components/admin/ImageCropModal";
import { ensureProductCodes, getNextProductCode } from "@/lib/product-code";
import {
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Check,
  X,
  AlertCircle,
  ExternalLink,
  Loader2,
  Sparkles,
  Grid,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Star,
  Search,
} from "lucide-react";

const REPO = "amna-p/croche-box";
const BRANCH = "main";
const OAUTH_BASE = "https://croche-cms-oauth.vercel.app";
const TOKEN_STORAGE_KEY = "croche_admin_github_token";

const TABS = [
  {
    id: "catalog",
    label: "Catalog Products",
    singular: "Product",
    path: "src/data/catalog.json",
    icon: ShoppingBag,
    description: "Manage Hand-Finished Pieces in the storefront catalog.",
  },
  {
    id: "categories",
    label: "Categories",
    singular: "Category",
    path: "src/data/categories.json",
    icon: Grid,
    description: "Manage the 4-column category cards shown below the hero.",
  },
];

const EXISTING_IMAGES = [
  "/images/categories/keychains.webp",
  "/images/categories/bags.webp",
  "/images/categories/hair-accessories.webp",
  "/images/categories/bouquets.webp",
  "/images/categories/hats.webp",
  "/images/categories/amigurumi.webp",
  "/images/categories/tops.webp",
  "/images/pastel-flower.jpg",
  "/images/model-knit.jpg",
  "/images/cream-knitwear.jpg",
  "/images/crochet-bag.jpg",
  "/images/woven-tote.jpg",
  "/images/crochet-hat.jpg",
  "/images/crochet-box.jpg",
  "/images/yarn-skeins.jpg",
  "/images/product-hero.jpg",
  "/images/ceramic-yarn.jpg",
  "/images/hero-cover-landscape.webp",
  "/images/hero-cover-portrait.webp",
];

function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64Utf8(b64) {
  const binary = atob(b64.replace(/\n/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

const MAX_IMAGE_BYTES = 150 * 1024; // 150 KB

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      resolve(result.split(",")[1] || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

async function compressImageToLimit(file, maxBytes = MAX_IMAGE_BYTES) {
  if (file.size <= maxBytes) {
    return file;
  }

  const img = await loadImageElement(file);
  const dimensionSteps = [1600, 1400, 1200, 1000, 800];
  const qualitySteps = [0.9, 0.85, 0.8, 0.75, 0.7, 0.65];

  let bestBlob = null;

  for (const maxDim of dimensionSteps) {
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of qualitySteps) {
      const blob = await canvasToBlob(canvas, "image/webp", quality);
      if (!blob) continue;
      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
      }
      if (blob.size <= maxBytes) {
        const baseName = file.name.replace(/\.[^.]+$/, "");
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
      }
    }
  }

  if (bestBlob) {
    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([bestBlob], `${baseName}.webp`, { type: "image/webp" });
  }
  return file;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createEmptyItem(tabId, categoriesList, existingItems = []) {
  if (tabId === "categories") {
    return {
      id: "",
      title: "",
      subtitle: "",
      image: "",
    };
  }
  const defaultCategory = categoriesList[0]?.id || "bags";
  return {
    id: `p-${Date.now()}`,
    code: getNextProductCode(defaultCategory, categoriesList, existingItems),
    name: "",
    category: defaultCategory,
    price: "",
    image: "",
    images: [],
    description: "",
    badge: "",
  };
}

export default function AdminDashboard() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("catalog");
  const [items, setItems] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [pendingFiles, setPendingFiles] = useState({});
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingDraft, setUploadingDraft] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });

  // Editor state: mode is null | "add" | "edit"
  const [editorMode, setEditorMode] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const [draftItem, setDraftItem] = useState(null);
  const [extraImagePath, setExtraImagePath] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [editorError, setEditorError] = useState("");
  const [cropQueue, setCropQueue] = useState([]);
  const [cropTotal, setCropTotal] = useState(0);

  const formId = useId();
  const dialogRef = useRef(null);
  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0];

  const fetchUser = useCallback(async (accessToken) => {
    const res = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    });
    if (!res.ok) {
      throw new Error("GitHub session expired or invalid.");
    }
    return res.json();
  }, []);

  // Restore saved token on mount
  useEffect(() => {
    const saved = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!saved) return;
    let cancelled = false;
    fetchUser(saved)
      .then((u) => {
        if (cancelled) return;
        setToken(saved);
        setUser(u);
      })
      .catch(() => {
        if (!cancelled) {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [fetchUser]);

  // Load active tab JSON (and categories list for product dropdown) whenever token or activeTab changes
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
    };

    const fetchCategories =
      currentTab.id === "categories"
        ? Promise.resolve(null)
        : fetch(
            `https://api.github.com/repos/${REPO}/contents/src/data/categories.json?ref=${BRANCH}`,
            { headers, cache: "no-store" }
          )
            .then((r) => (r.ok ? r.json() : null))
            .then((d) =>
              d ? JSON.parse(decodeBase64Utf8(d.content)).items || [] : null
            );

    Promise.all([
      fetch(
        `https://api.github.com/repos/${REPO}/contents/${currentTab.path}?ref=${BRANCH}`,
        { headers, cache: "no-store" }
      ).then(async (res) => {
        if (!res.ok) {
          throw new Error(`Could not load ${currentTab.path} (${res.status})`);
        }
        return res.json();
      }),
      fetchCategories,
    ])
      .then(([data, loadedCategories]) => {
        if (cancelled) return;
        const parsed = JSON.parse(decodeBase64Utf8(data.content));
        const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
        if (currentTab.id === "categories") {
          setItems(rawItems);
          setCategoriesList(rawItems);
          setHasUnsavedChanges(false);
        } else {
          const cats = loadedCategories || [];
          if (loadedCategories) setCategoriesList(loadedCategories);
          const { items: codedItems, changed } = ensureProductCodes(
            rawItems,
            cats
          );
          setItems(codedItems);
          setHasUnsavedChanges(changed);
        }
        setPendingFiles((prev) => {
          Object.values(prev).forEach((entry) => {
            if (entry?.previewUrl) URL.revokeObjectURL(entry.previewUrl);
          });
          return {};
        });
        setEditorMode(null);
        setEditingIndex(null);
        setDraftItem(null);
        setStatusMessage({ type: "", text: "" });
      })
      .catch((err) => {
        if (cancelled) return;
        setStatusMessage({
          type: "error",
          text: err instanceof Error ? err.message : "Failed to load data.",
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, currentTab.id, currentTab.path]);

  const handleGitHubLogin = () => {
    setAuthError("");
    setAuthLoading(true);

    const authUrl = `${OAUTH_BASE}/auth?provider=github&site_id=${encodeURIComponent(
      window.location.host
    )}&scope=repo`;

    const popup = window.open(
      authUrl,
      "croche-github-oauth",
      "width=600,height=700,resizable=yes,scrollbars=yes"
    );

    if (!popup) {
      setAuthLoading(false);
      setAuthError("Popup was blocked. Please allow popups for this site.");
      return;
    }

    let settled = false;

    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      clearInterval(pollClosed);
    };

    const onMessage = async (event) => {
      if (event.origin !== OAUTH_BASE) return;
      if (event.data === "authorizing:github") {
        event.source?.postMessage("authorizing:github", event.origin);
        return;
      }
      if (
        typeof event.data === "string" &&
        event.data.startsWith("authorization:github:")
      ) {
        settled = true;
        cleanup();

        const isSuccess = event.data.startsWith("authorization:github:success:");
        const rawPayload = event.data.replace(
          /^authorization:github:(success|error):/,
          ""
        );

        try {
          const parsed = JSON.parse(rawPayload);
          if (!isSuccess || !parsed.token) {
            throw new Error(parsed.message || "GitHub authentication failed.");
          }
          const u = await fetchUser(parsed.token);
          window.localStorage.setItem(TOKEN_STORAGE_KEY, parsed.token);
          setToken(parsed.token);
          setUser(u);
        } catch (err) {
          setAuthError(
            err instanceof Error ? err.message : "Authentication failed."
          );
        } finally {
          setAuthLoading(false);
        }
      }
    };

    window.addEventListener("message", onMessage);

    const pollClosed = setInterval(() => {
      if (popup.closed && !settled) {
        cleanup();
        setAuthLoading(false);
        setAuthError("Sign-in window closed before completing authentication.");
      }
    }, 300);
  };

  const handleLogout = () => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setItems([]);
    setPendingFiles((prev) => {
      Object.values(prev).forEach((entry) => {
        if (entry?.previewUrl) URL.revokeObjectURL(entry.previewUrl);
      });
      return {};
    });
    setEditorMode(null);
    setDraftItem(null);
    setStatusMessage({ type: "", text: "" });
  };

  const resolvePreviewSrc = (imgPath) =>
    pendingFiles[imgPath]?.previewUrl || imgPath;

  // Sync native <dialog> modal open/close with editorMode
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (editorMode && draftItem) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [editorMode, draftItem]);

  const openAddEditor = () => {
    setEditorMode("add");
    setEditingIndex(null);
    setEditorError("");
    setDraftItem(createEmptyItem(activeTab, categoriesList, items));
  };

  const openEditEditor = (index) => {
    const source = items[index];
    const normalizedImages =
      activeTab === "catalog"
        ? Array.isArray(source.images) && source.images.length > 0
          ? source.images
          : source.image
            ? [source.image]
            : []
        : undefined;
    setEditorMode("edit");
    setEditingIndex(index);
    setExtraImagePath("");
    setEditorError("");
    setDraftItem({
      ...source,
      ...(normalizedImages ? { images: normalizedImages } : {}),
    });
  };

  const closeEditor = () => {
    setEditorMode(null);
    setEditingIndex(null);
    setEditorError("");
    setDraftItem(null);
  };

  const handleDraftChange = (field, value) => {
    setDraftItem((prev) => {
      const next = { ...prev, [field]: value };
      if (activeTab === "catalog" && field === "category") {
        if (editorMode === "add" || !prev.code) {
          next.code = getNextProductCode(value, categoriesList, items);
        }
      }
      return next;
    });
  };

  const handleSaveDraft = (e) => {
    e.preventDefault();
    if (!draftItem) return;

    let itemToSave = { ...draftItem };
    if (activeTab === "categories") {
      if (!itemToSave.id) {
        itemToSave.id = slugify(itemToSave.title) || `category-${Date.now()}`;
      }
      if (!itemToSave.image) {
        setEditorError("Please upload a category image before saving.");
        return;
      }
    }
    if (activeTab === "catalog") {
      const imgs =
        Array.isArray(itemToSave.images) && itemToSave.images.length > 0
          ? itemToSave.images
          : itemToSave.image
            ? [itemToSave.image]
            : [];
      if (imgs.length === 0) {
        setEditorError("Please upload at least one product image before saving.");
        return;
      }
      if (!itemToSave.code) {
        itemToSave.code = getNextProductCode(
          itemToSave.category,
          categoriesList,
          items
        );
      }
      itemToSave.price = parseFloat(itemToSave.price) || 0;
      itemToSave.images = imgs;
      itemToSave.image = imgs[0];
    }
    setEditorError("");

    if (editorMode === "add") {
      setItems((prev) => [...prev, itemToSave]);
    } else if (editorMode === "edit" && editingIndex !== null) {
      setItems((prev) =>
        prev.map((item, i) => (i === editingIndex ? itemToSave : item))
      );
    }

    setHasUnsavedChanges(true);
    closeEditor();
  };

  const handleRemoveItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
    setHasUnsavedChanges(true);
    if (editorMode === "edit" && editingIndex === index) {
      closeEditor();
    }
  };

  const stageCroppedFile = async (croppedFile) => {
    setUploadingDraft(true);
    setStatusMessage({ type: "", text: "" });
    try {
      const file = await compressImageToLimit(croppedFile, MAX_IMAGE_BYTES);
      const sizeKb = Math.round(file.size / 1024);
      const safeName = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}-${file.name
        .toLowerCase()
        .replace(/[^a-z0-9.-]+/g, "-")}`;
      const folder =
        activeTab === "categories"
          ? "categories"
          : activeTab === "catalog"
            ? "products"
            : "uploads";
      const publicPath = `/images/${folder}/${safeName}`;
      const base64 = await fileToBase64(file);
      const previewUrl = URL.createObjectURL(file);

      setPendingFiles((prev) => ({
        ...prev,
        [publicPath]: { base64, previewUrl },
      }));

      if (activeTab === "catalog") {
        setDraftItem((prev) => {
          const existing = Array.isArray(prev.images) ? prev.images : [];
          const next = [...existing, publicPath];
          return { ...prev, images: next, image: next[0] || "" };
        });
      } else {
        handleDraftChange("image", publicPath);
      }
      setEditorError("");

      setStatusMessage({
        type: "success",
        text: `Cropped & staged (${sizeKb} KB). Save the item and click Publish Changes to commit everything together.`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Image processing failed.",
      });
    } finally {
      setUploadingDraft(false);
    }
  };

  const handleImageUpload = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    setCropTotal(files.length);
    setCropQueue(files);
  };

  const handlePublish = async () => {
    if (!token) return;
    setSaving(true);
    setStatusMessage({ type: "", text: "" });

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      };

      // Collect only staged images that are actually referenced in items
      const referencedPaths = new Set();
      items.forEach((item) => {
        if (item.image) referencedPaths.add(item.image);
        if (Array.isArray(item.images)) {
          item.images.forEach((p) => referencedPaths.add(p));
        }
      });
      const filesToCommit = Object.entries(pendingFiles).filter(([path]) =>
        referencedPaths.has(path)
      );

      // 1. Get current branch HEAD commit SHA
      const refRes = await fetch(
        `https://api.github.com/repos/${REPO}/git/ref/heads/${BRANCH}`,
        { headers, cache: "no-store" }
      );
      if (!refRes.ok) throw new Error("Could not read branch reference.");
      const refData = await refRes.json();
      const latestCommitSha = refData.object.sha;

      // 2. Get base tree SHA from HEAD commit
      const commitRes = await fetch(
        `https://api.github.com/repos/${REPO}/git/commits/${latestCommitSha}`,
        { headers, cache: "no-store" }
      );
      if (!commitRes.ok) throw new Error("Could not read latest commit.");
      const commitData = await commitRes.json();
      const baseTreeSha = commitData.tree.sha;

      // 3. Create blobs for staged images + updated JSON
      const formattedJson = JSON.stringify({ items }, null, 2) + "\n";
      const blobRequests = [
        ...filesToCommit.map(async ([publicPath, entry]) => {
          const blobRes = await fetch(
            `https://api.github.com/repos/${REPO}/git/blobs`,
            {
              method: "POST",
              headers,
              body: JSON.stringify({
                content: entry.base64,
                encoding: "base64",
              }),
            }
          );
          if (!blobRes.ok) {
            throw new Error(`Failed to upload ${publicPath}`);
          }
          const blobData = await blobRes.json();
          return {
            path: `public${publicPath}`,
            mode: "100644",
            type: "blob",
            sha: blobData.sha,
          };
        }),
        (async () => {
          const blobRes = await fetch(
            `https://api.github.com/repos/${REPO}/git/blobs`,
            {
              method: "POST",
              headers,
              body: JSON.stringify({
                content: encodeBase64Utf8(formattedJson),
                encoding: "base64",
              }),
            }
          );
          if (!blobRes.ok) {
            throw new Error(`Failed to stage ${currentTab.path}`);
          }
          const blobData = await blobRes.json();
          return {
            path: currentTab.path,
            mode: "100644",
            type: "blob",
            sha: blobData.sha,
          };
        })(),
      ];

      const treeEntries = await Promise.all(blobRequests);

      // 4. Create new tree
      const treeRes = await fetch(
        `https://api.github.com/repos/${REPO}/git/trees`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            base_tree: baseTreeSha,
            tree: treeEntries,
          }),
        }
      );
      if (!treeRes.ok) throw new Error("Failed to create Git tree.");
      const treeData = await treeRes.json();

      // 5. Create single commit
      const newCommitRes = await fetch(
        `https://api.github.com/repos/${REPO}/git/commits`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            message: `Update ${currentTab.label} via Croche Box Admin`,
            tree: treeData.sha,
            parents: [latestCommitSha],
          }),
        }
      );
      if (!newCommitRes.ok) throw new Error("Failed to create commit.");
      const newCommitData = await newCommitRes.json();

      // 6. Update branch ref
      const updateRefRes = await fetch(
        `https://api.github.com/repos/${REPO}/git/refs/heads/${BRANCH}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ sha: newCommitData.sha }),
        }
      );
      if (!updateRefRes.ok) {
        const errData = await updateRefRes.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to publish changes.");
      }

      setPendingFiles((prev) => {
        Object.values(prev).forEach((entry) => {
          if (entry?.previewUrl) URL.revokeObjectURL(entry.previewUrl);
        });
        return {};
      });
      setHasUnsavedChanges(false);
      if (activeTab === "categories") {
        setCategoriesList(items);
      }
      setStatusMessage({
        type: "success",
        text: `Published ${currentTab.label}${
          filesToCommit.length > 0
            ? ` and ${filesToCommit.length} image${filesToCommit.length > 1 ? "s" : ""}`
            : ""
        } in 1 commit! Vercel will redeploy your storefront shortly.`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to publish.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#FAF7EE] text-[#28231E] flex flex-col">
        <header className="px-6 py-5 border-b border-[#ECE2CB] flex items-center justify-between max-w-5xl w-full mx-auto">
          <Link href="/" className="font-serif text-2xl tracking-tight">
            Croche Box
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-[#6B6457] hover:text-[#28231E] inline-flex items-center gap-1.5"
          >
            <span>Back to Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="w-full max-w-md bg-[#FAF6EC] rounded-[2rem] border border-[#ECE2CB] p-8 sm:p-10 shadow-xs text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3EACB] text-[#6E6437] text-xs font-semibold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Atelier Studio</span>
            </div>

            <div className="space-y-2">
              <h1 className="font-serif text-3xl sm:text-4xl text-[#28231E]">
                Croche Box Admin
              </h1>
              <p className="text-sm text-[#6B6457]">
                Sign in with GitHub to edit your catalog products and
                categories.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FDF2F0] border border-[#E8C5BE] px-4 py-3 text-xs text-[#8A3528] flex items-start gap-2 text-left"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGitHubLogin}
              disabled={authLoading}
              className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#28231E] hover:bg-[#3C352E] text-[#FAF7EE] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2.5 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E876F]"
            >
              {authLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connecting to GitHub...</span>
                </>
              ) : (
                <span>Sign in with GitHub</span>
              )}
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7EE] text-[#28231E] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#FAF7EE]/90 backdrop-blur-md border-b border-[#ECE2CB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-serif text-2xl tracking-tight text-[#28231E]"
            >
              Croche Box
            </Link>
            <span className="text-xs uppercase tracking-widest font-semibold px-2.5 py-1 rounded-full bg-[#EEF1E8] text-[#555E47]">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <span className="text-xs text-[#6B6457] hidden sm:inline">
                Signed in as{" "}
                <strong className="text-[#28231E] font-semibold">
                  @{user.login}
                </strong>
              </span>
            )}
            <Link
              href="/"
              className="min-h-[40px] px-4 py-2 rounded-full border border-[#DFD3BA] hover:bg-[#F3EACB] text-xs font-medium text-[#28231E] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] px-4 py-2 rounded-full border border-[#DFD3BA] hover:bg-[#FDF2F0] hover:border-[#E8C5BE] hover:text-[#8A3528] text-xs font-medium text-[#6B6457] inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        {/* Heading & Tab Navigation */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="font-serif text-3xl sm:text-4xl text-[#28231E]">
              Storefront Content
            </h1>
            <p className="text-sm text-[#6B6457]">{currentTab.description}</p>
          </div>

          <nav aria-label="Content sections">
            <div
              role="tablist"
              aria-label="Storefront collections"
              className="inline-flex flex-wrap gap-2 bg-[#F3EACB]/50 p-1.5 rounded-2xl border border-[#ECE2CB]"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => {
                      setLoadingData(true);
                      setSearchQuery("");
                      setActiveTab(tab.id);
                    }}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E876F] ${
                      selected
                        ? "bg-[#28231E] text-[#FAF7EE] shadow-2xs"
                        : "text-[#635C4F] hover:bg-[#FAF6EC]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Status Announcement */}
        {statusMessage.text && (
          <div
            role={statusMessage.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`rounded-2xl px-4 py-3 text-xs font-medium flex items-center gap-2.5 border ${
              statusMessage.type === "error"
                ? "bg-[#FDF2F0] border-[#E8C5BE] text-[#8A3528]"
                : "bg-[#EEF1E8] border-[#DCE2D4] text-[#454E37]"
            }`}
          >
            {statusMessage.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Check className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Tab Panel */}
        <section
          role="tabpanel"
          id={`panel-${currentTab.id}`}
          aria-labelledby={`tab-${currentTab.id}`}
          className="space-y-6"
        >
          {/* Action Bar: + Add & Publish */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={openAddEditor}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#FAF6EC] hover:bg-[#F3EACB] border border-[#DFD3BA] text-xs font-semibold text-[#28231E] inline-flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E876F]"
            >
              <Plus className="w-4 h-4" />
              <span>Add {currentTab.singular}</span>
            </button>

            <div className="flex items-center gap-3">
              {hasUnsavedChanges && (
                <span className="text-xs font-medium text-[#8A6D2F]">
                  Unpublished changes
                </span>
              )}
              <button
                type="button"
                onClick={handlePublish}
                disabled={!hasUnsavedChanges || saving || loadingData}
                className={`min-h-[44px] px-7 py-2.5 rounded-full text-xs font-semibold tracking-wide inline-flex items-center gap-2 transition-colors ${
                  !hasUnsavedChanges || saving || loadingData
                    ? "bg-[#E5DEC9] text-[#9A9284] cursor-not-allowed"
                    : "bg-[#7D856F] hover:bg-[#6A725D] text-[#FDFCF7] shadow-xs"
                }`}
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Publish Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Add / Edit Modal Popup */}
          <dialog
            ref={dialogRef}
            onClose={closeEditor}
            onClick={(e) => {
              if (e.target === dialogRef.current) closeEditor();
            }}
            aria-labelledby={`${formId}-modal-title`}
            className="m-auto w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] max-w-2xl max-h-[92dvh] overflow-y-auto overscroll-contain rounded-3xl sm:rounded-[2rem] bg-[#FAF6EC] border border-[#ECE2CB] p-4 sm:p-8 shadow-2xl text-[#28231E] backdrop:bg-[#28231E]/40 backdrop:backdrop-blur-xs"
          >
            {editorMode && draftItem && (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-[#ECE2CB] pb-3">
                  <h2
                    id={`${formId}-modal-title`}
                    className="font-serif text-xl sm:text-2xl text-[#28231E]"
                  >
                    {editorMode === "add"
                      ? `Add ${currentTab.singular}`
                      : `Edit ${draftItem.title || draftItem.name || currentTab.singular}`}
                  </h2>
                  <button
                    type="button"
                    onClick={closeEditor}
                    aria-label="Close editor"
                    className="w-9 h-9 rounded-full hover:bg-[#F3EACB] flex items-center justify-center text-[#6B6457]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveDraft} className="space-y-5">
                  {editorError && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-[#FDF2F0] border border-[#E8C5BE] px-4 py-2.5 text-xs font-medium text-[#8A3528] flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{editorError}</span>
                    </div>
                  )}
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Image Preview + Upload for Categories & Catalog */}
                  {activeTab === "categories" && (
                    <div className="w-full lg:w-52 shrink-0 space-y-3">
                      <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#EAE1CB] border border-[#DFD3BA]">
                        {draftItem.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={resolvePreviewSrc(draftItem.image)}
                            alt={draftItem.title || draftItem.name || "Preview"}
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        {/* Image path selector (hidden — upload button only)
                        <label
                          htmlFor={`${formId}-draft-img`}
                          className="block text-xs font-medium text-[#544D42]"
                        >
                          Image path
                        </label>
                        <input
                          id={`${formId}-draft-img`}
                          type="text"
                          required
                          list={`${formId}-images-list`}
                          value={draftItem.image || ""}
                          onChange={(e) =>
                            handleDraftChange("image", e.target.value)
                          }
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-sm text-[#28231E] focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                        />
                        */}

                        <label className="min-h-[44px] w-full px-3 py-2 rounded-xl bg-[#F3EACB] hover:bg-[#ECE0B8] border border-[#E4D7B4] text-xs font-medium text-[#28231E] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors">
                          {uploadingDraft ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload new image</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) =>
                              handleImageUpload(e.target.files)
                            }
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {activeTab === "catalog" && (
                    <div className="w-full lg:w-60 shrink-0 space-y-3">
                      <span className="block text-xs font-medium text-[#544D42]">
                        Product images ({(draftItem.images || []).length})
                      </span>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {(draftItem.images || []).map((imgSrc, imgIdx, arr) => (
                          <div
                            key={`${imgSrc}-${imgIdx}`}
                            className={`relative rounded-xl overflow-hidden bg-[#EAE1CB] border ${
                              imgIdx === 0
                                ? "border-[#7E876F] ring-2 ring-[#7E876F]/40"
                                : "border-[#DFD3BA]"
                            }`}
                          >
                            <div className="relative aspect-square w-full">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={resolvePreviewSrc(imgSrc)}
                                alt={`Product ${imgIdx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              {imgIdx === 0 && (
                                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-full bg-[#28231E]/85 text-[#FAF7EE] text-[9px] font-semibold uppercase">
                                  Cover
                                </span>
                              )}
                              <button
                                type="button"
                                aria-label={`Remove image ${imgIdx + 1}`}
                                onClick={() => {
                                  const next = arr.filter(
                                    (_, i) => i !== imgIdx
                                  );
                                  setDraftItem((prev) => ({
                                    ...prev,
                                    images: next,
                                    image: next[0] || "",
                                  }));
                                }}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#28231E]/80 text-[#FAF7EE] flex items-center justify-center hover:bg-[#8A3528]"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Reorder & Set Cover Bar */}
                            <div className="flex items-center justify-between gap-1 px-1 py-1 bg-[#FAF7EE] border-t border-[#ECE2CB]">
                              <button
                                type="button"
                                disabled={imgIdx === 0}
                                aria-label={`Move image ${imgIdx + 1} left`}
                                onClick={() => {
                                  const next = [...arr];
                                  [next[imgIdx - 1], next[imgIdx]] = [
                                    next[imgIdx],
                                    next[imgIdx - 1],
                                  ];
                                  setDraftItem((prev) => ({
                                    ...prev,
                                    images: next,
                                    image: next[0] || "",
                                  }));
                                }}
                                className="w-6 h-6 rounded-md hover:bg-[#F3EACB] disabled:opacity-30 flex items-center justify-center text-[#544D42]"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>

                              {imgIdx > 0 ? (
                                <button
                                  type="button"
                                  aria-label={`Set image ${imgIdx + 1} as cover`}
                                  onClick={() => {
                                    const next = [
                                      imgSrc,
                                      ...arr.filter((_, i) => i !== imgIdx),
                                    ];
                                    setDraftItem((prev) => ({
                                      ...prev,
                                      images: next,
                                      image: next[0] || "",
                                    }));
                                  }}
                                  className="px-1.5 h-6 rounded-md hover:bg-[#F3EACB] text-[10px] font-medium text-[#544D42] inline-flex items-center gap-0.5"
                                >
                                  <Star className="w-2.5 h-2.5" />
                                  <span>Cover</span>
                                </button>
                              ) : (
                                <span className="text-[10px] font-medium text-[#7E876F]">
                                  1st
                                </span>
                              )}

                              <button
                                type="button"
                                disabled={imgIdx === arr.length - 1}
                                aria-label={`Move image ${imgIdx + 1} right`}
                                onClick={() => {
                                  const next = [...arr];
                                  [next[imgIdx], next[imgIdx + 1]] = [
                                    next[imgIdx + 1],
                                    next[imgIdx],
                                  ];
                                  setDraftItem((prev) => ({
                                    ...prev,
                                    images: next,
                                    image: next[0] || "",
                                  }));
                                }}
                                className="w-6 h-6 rounded-md hover:bg-[#F3EACB] disabled:opacity-30 flex items-center justify-center text-[#544D42]"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <label className="min-h-[44px] w-full px-3 py-2 rounded-xl bg-[#F3EACB] hover:bg-[#ECE0B8] border border-[#E4D7B4] text-xs font-medium text-[#28231E] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors">
                        {uploadingDraft ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload images (multiple)</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="sr-only"
                          onChange={(e) => {
                            handleImageUpload(e.target.files);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {/* Existing image path selector (hidden — upload button only)
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          aria-label="Add existing image path"
                          placeholder="/images/..."
                          list={`${formId}-images-list`}
                          value={extraImagePath}
                          onChange={(e) => setExtraImagePath(e.target.value)}
                          className="flex-1 min-w-0 min-h-[40px] px-2.5 py-1.5 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-xs text-[#28231E]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const trimmed = extraImagePath.trim();
                            if (!trimmed) return;
                            setDraftItem((prev) => {
                              const next = [...(prev.images || []), trimmed];
                              return {
                                ...prev,
                                images: next,
                                image: next[0] || "",
                              };
                            });
                            setExtraImagePath("");
                          }}
                          className="min-h-[40px] px-3 rounded-xl border border-[#DFD3BA] hover:bg-[#F3EACB] text-xs font-medium text-[#28231E]"
                        >
                          Add
                        </button>
                      </div>
                      */}
                    </div>
                  )}

                  {/* Form Fields */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeTab === "categories" && (
                      <>
                        <div className="space-y-1.5 sm:col-span-2">
                          <label
                            htmlFor={`${formId}-draft-title`}
                            className="block text-xs font-medium text-[#544D42]"
                          >
                            Title
                          </label>
                          <input
                            id={`${formId}-draft-title`}
                            type="text"
                            required
                            value={draftItem.title || ""}
                            onChange={(e) =>
                              handleDraftChange("title", e.target.value)
                            }
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-sm text-[#28231E] focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                          />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <label
                            htmlFor={`${formId}-draft-subtitle`}
                            className="block text-xs font-medium text-[#544D42]"
                          >
                            Subtitle
                          </label>
                          <input
                            id={`${formId}-draft-subtitle`}
                            type="text"
                            required
                            value={draftItem.subtitle || ""}
                            onChange={(e) =>
                              handleDraftChange("subtitle", e.target.value)
                            }
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-sm text-[#28231E] focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                          />
                        </div>
                      </>
                    )}

                    {activeTab === "catalog" && (
                      <>
                        <div className="space-y-1.5 sm:col-span-2">
                          <label
                            htmlFor={`${formId}-draft-prod-code`}
                            className="block text-xs font-medium text-[#544D42]"
                          >
                            Product code
                          </label>
                          <input
                            id={`${formId}-draft-prod-code`}
                            type="text"
                            readOnly
                            value={draftItem.code || ""}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#F3EACB]/50 border border-[#DFD3BA] text-sm font-semibold tabular-nums text-[#4E473C] cursor-default"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${formId}-draft-prod-name`}
                            className="block text-xs font-medium text-[#544D42]"
                          >
                            Product name
                          </label>
                          <input
                            id={`${formId}-draft-prod-name`}
                            type="text"
                            required
                            value={draftItem.name || ""}
                            onChange={(e) =>
                              handleDraftChange("name", e.target.value)
                            }
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-sm text-[#28231E] focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${formId}-draft-prod-price`}
                            className="block text-xs font-medium text-[#544D42]"
                          >
                            Price (INR)
                          </label>
                          <input
                            id={`${formId}-draft-prod-price`}
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            value={draftItem.price ?? ""}
                            onChange={(e) =>
                              handleDraftChange("price", e.target.value)
                            }
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-sm text-[#28231E] focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${formId}-draft-prod-cat`}
                            className="block text-xs font-medium text-[#544D42]"
                          >
                            Category
                          </label>
                          <select
                            id={`${formId}-draft-prod-cat`}
                            value={draftItem.category || ""}
                            onChange={(e) =>
                              handleDraftChange("category", e.target.value)
                            }
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-sm text-[#28231E] focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                          >
                            {categoriesList.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${formId}-draft-prod-badge`}
                            className="block text-xs font-medium text-[#544D42]"
                          >
                            Badge (optional)
                          </label>
                          <input
                            id={`${formId}-draft-prod-badge`}
                            type="text"
                            value={draftItem.badge || ""}
                            onChange={(e) =>
                              handleDraftChange("badge", e.target.value)
                            }
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-sm text-[#28231E] focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                          />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <label
                            htmlFor={`${formId}-draft-prod-desc`}
                            className="block text-xs font-medium text-[#544D42]"
                          >
                            Description (optional)
                          </label>
                          <textarea
                            id={`${formId}-draft-prod-desc`}
                            rows={2}
                            value={draftItem.description || ""}
                            onChange={(e) =>
                              handleDraftChange("description", e.target.value)
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#FAF7EE] border border-[#DFD3BA] text-sm text-[#28231E] focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#ECE2CB]">
                  <button
                    type="button"
                    onClick={closeEditor}
                    className="min-h-[44px] px-5 py-2 rounded-full border border-[#DFD3BA] hover:bg-[#F3EACB] text-xs font-medium text-[#544D42] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-6 py-2 rounded-full bg-[#28231E] hover:bg-[#3C352E] text-[#FAF7EE] text-xs font-semibold transition-colors"
                  >
                    {editorMode === "add" ? "Add to List" : "Save Changes"}
                  </button>
                </div>
              </form>

              <datalist id={`${formId}-images-list`}>
                  {EXISTING_IMAGES.map((img) => (
                    <option key={img} value={img} />
                  ))}
                </datalist>
              </div>
            )}
          </dialog>

          <ImageCropModal
            file={cropQueue[0] || null}
            aspectRatio={activeTab === "categories" ? 4 / 3 : 1}
            aspectLabel={activeTab === "categories" ? "4:3" : "1:1"}
            queuePosition={
              cropTotal > 1
                ? `${cropTotal - cropQueue.length + 1} of ${cropTotal}`
                : null
            }
            onConfirm={async (croppedFile) => {
              await stageCroppedFile(croppedFile);
              setCropQueue((prev) => prev.slice(1));
            }}
            onCancel={() => {
              setCropQueue((prev) => prev.slice(1));
            }}
          />

          {/* Search Bar */}
          {!loadingData && items.length > 0 && (() => {
            const normalized = searchQuery.trim().toLowerCase().replace(/^#/, "");
            const matchCount = normalized
              ? items.filter((item) => {
                  const categoryTitle =
                    activeTab === "catalog"
                      ? categoriesList.find((c) => c.id === item.category)
                          ?.title || item.category || ""
                      : "";
                  const haystack =
                    activeTab === "catalog"
                      ? `${item.code || ""} ${item.name || ""} ${categoryTitle} ${item.badge || ""}`
                      : `${item.title || ""} ${item.subtitle || ""} ${item.id || ""}`;
                  return haystack.toLowerCase().includes(normalized);
                }).length
              : items.length;

            return (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#7A7265] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      activeTab === "catalog"
                        ? "Search by code, product name, or category..."
                        : "Search categories..."
                    }
                    aria-label={
                      activeTab === "catalog"
                        ? "Search catalog products"
                        : "Search categories"
                    }
                    className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-full bg-[#FAF6EC] border border-[#DFD3BA] text-sm text-[#28231E] placeholder:text-[#9C9486] focus-visible:outline-2 focus-visible:outline-[#7E876F] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[#7A7265] hover:text-[#28231E] hover:bg-[#EADFC5] transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {normalized && (
                  <span className="text-xs text-[#6B6457] tabular-nums px-1">
                    {matchCount} {matchCount === 1 ? "result" : "results"}
                  </span>
                )}
              </div>
            );
          })()}

          {/* Read-only Items List */}
          {loadingData ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-sm text-[#6B6457]">
              <Loader2 className="w-6 h-6 animate-spin text-[#7E876F]" />
              <span>Loading {currentTab.label} from GitHub...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-[#FAF6EC] rounded-3xl border border-[#ECE2CB] p-10 text-center text-sm text-[#6B6457]">
              No {currentTab.label.toLowerCase()} yet. Click{" "}
              <strong>Add {currentTab.singular}</strong> to create one.
            </div>
          ) : (() => {
            const normalized = searchQuery.trim().toLowerCase().replace(/^#/, "");
            const entries = items
              .map((item, idx) => ({ item, idx }))
              .filter(({ item }) => {
                if (!normalized) return true;
                const categoryTitle =
                  activeTab === "catalog"
                    ? categoriesList.find((c) => c.id === item.category)
                        ?.title || item.category || ""
                    : "";
                const haystack =
                  activeTab === "catalog"
                    ? `${item.code || ""} ${item.name || ""} ${categoryTitle} ${item.badge || ""}`
                    : `${item.title || ""} ${item.subtitle || ""} ${item.id || ""}`;
                return haystack.toLowerCase().includes(normalized);
              });

            if (normalized && activeTab === "catalog") {
              entries.sort((a, b) => {
                const aExact = String(a.item.code || "").toLowerCase() === normalized ? 0 : 1;
                const bExact = String(b.item.code || "").toLowerCase() === normalized ? 0 : 1;
                return aExact - bExact;
              });
            }

            if (entries.length === 0) {
              return (
                <div className="bg-[#FAF6EC] rounded-3xl border border-[#ECE2CB] p-10 text-center text-sm text-[#6B6457]">
                  No {currentTab.label.toLowerCase()} match &ldquo;{searchQuery.trim()}&rdquo;.
                </div>
              );
            }

            return (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {entries.map(({ item, idx }) => {
                const displayName = item.title || item.name || `Item ${idx + 1}`;
                const categoryTitle =
                  activeTab === "catalog"
                    ? categoriesList.find((c) => c.id === item.category)
                        ?.title || item.category
                    : null;

                return (
                  <li
                    key={item.id || idx}
                    className="bg-[#FAF6EC] rounded-2xl border border-[#ECE2CB] p-4 flex items-center gap-4 hover:border-[#D5C7A9] transition-colors"
                  >
                    <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-[#EAE1CB] border border-[#DFD3BA]">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={resolvePreviewSrc(item.image)}
                          alt={displayName}
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="font-serif text-lg text-[#28231E] font-medium leading-snug">
                        {displayName}
                      </h3>

                      {activeTab === "categories" && (
                        <p className="text-xs text-[#736B5E] truncate">
                          {item.subtitle}
                        </p>
                      )}

                      {activeTab === "catalog" && (
                        <div className="flex flex-wrap items-center gap-2">
                          {item.code && (
                            <span className="text-[10px] tracking-wider font-semibold tabular-nums px-2 py-0.5 rounded-full bg-[#EEF1E8] text-[#555E47]">
                              #{item.code}
                            </span>
                          )}
                          <p className="text-xs text-[#736B5E]">
                            {categoryTitle} · ₹{Number(item.price || 0).toFixed(2)}
                          </p>
                          {item.badge && (
                            <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-[#F3EACB] text-[#6E6437]">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditEditor(idx)}
                        aria-label={`Edit ${displayName}`}
                        className="w-10 h-10 rounded-full hover:bg-[#F3EACB] text-[#544D42] hover:text-[#28231E] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        aria-label={`Remove ${displayName}`}
                        className="w-10 h-10 rounded-full hover:bg-[#FDF2F0] text-[#8A3528] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#7E876F]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            );
          })()}
        </section>
      </main>
    </div>
  );
}
