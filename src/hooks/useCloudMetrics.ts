import { useQuery } from "@tanstack/react-query";

export type ResourceMetric = {
  cpu: number;
  ram: number;
  storage: number;
  network: number;
  gpu: number;
  efficiency: number; // 0–100
};

export type ClusterRow = {
  id: number;
  name: string;
  metrics: ResourceMetric;
};

export type DrillLevel = "cluster" | "namespace" | "pod";

type DummyProduct = {
  id: number;
  title: string;
  price: number;
  rating: number;
  stock: number;
  discountPercentage: number;
};

// Map raw API items → cloud cost rows with deterministic seeding
function mapToCluster(items: DummyProduct[], prefix: string): ClusterRow[] {
  return items.slice(0, 4).map((item, i) => {
    const base = item.price * (8 + i * 2);
    return {
      id: item.id,
      name: `${prefix} ${String.fromCharCode(65 + i)}`, // A, B, C, D
      metrics: {
        cpu:        Math.round(base * 0.38),
        ram:        Math.round(base * 0.21),
        storage:    Math.round(base * 0.038),
        network:    Math.round(base * 0.047),
        gpu:        Math.round(base * 0.126),
        efficiency: Math.round(item.discountPercentage * 1.8 + item.rating * 3) % 70 + 5,
      },
    };
  });
}

async function fetchCloudData(): Promise<{
  cluster: ClusterRow[];
  namespace: ClusterRow[];
  pod: ClusterRow[];
}> {
  const res = await fetch("https://dummyjson.com/products?limit=12&skip=0");
  if (!res.ok) throw new Error("Failed to fetch cloud metrics");
  const json = await res.json();
  const items: DummyProduct[] = json.products;

  return {
    cluster:   mapToCluster(items.slice(0, 4),  "Cluster"),
    namespace: mapToCluster(items.slice(4, 8),  "Namespace"),
    pod:       mapToCluster(items.slice(8, 12), "Pod"),
  };
}

export function useCloudMetrics() {
  return useQuery({
    queryKey: ["cloud-metrics"],
    queryFn:  fetchCloudData,
    staleTime: 5 * 60 * 1000, // 5 min — won't refetch on revisit
    gcTime:    10 * 60 * 1000,
    retry: 2,
  });
}
