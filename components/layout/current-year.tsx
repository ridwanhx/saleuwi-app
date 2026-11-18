import { cacheLife } from "next/cache";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function CurrentYear() {
  return <>{await getCurrentYear()}</>;
}