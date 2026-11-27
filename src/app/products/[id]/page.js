import { notFound } from "next/navigation";
import catalogData from "@/data/catalog.json";
import categoriesData from "@/data/categories.json";
import ProductDetailView from "@/components/ProductDetailView";

export function generateStaticParams() {
  return catalogData.items.map((product) => ({
    id: product.id,
  }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = catalogData.items.find((item) => item.id === id);
  if (!product) {
    return { title: "Product Not Found | Croche Box" };
  }
  return {
    title: `${product.name} | Croche Box`,
    description: product.description,
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = catalogData.items.find((item) => item.id === id);
  if (!product) {
    notFound();
  }

  const category = categoriesData.items.find(
    (cat) => cat.id === product.category
  );

  const categoryTitles = Object.fromEntries(
    categoriesData.items.map((cat) => [cat.id, cat.title])
  );

  const allOtherProducts = catalogData.items.filter(
    (item) => item.id !== product.id
  );

  return (
    <ProductDetailView
      product={product}
      categoryTitle={category?.title || product.category}
      otherProducts={allOtherProducts}
      categoryTitles={categoryTitles}
    />
  );
}
