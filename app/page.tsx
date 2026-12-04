import { Suspense } from "react";
import { connection } from "next/server";

async function RequestTime() {
  await connection();
  return <p>Rendered at request time: {new Date().toISOString()}</p>;
}

export default function Home() {
  return (
    <main>
      <h1>htmlLimitedBots: /.*/ with cacheComponents</h1>
      <p>
        Open the browser console. With Next.js 16.5.0 deployed to Vercel this
        page logs React hydration error #418.
      </p>
      <Suspense fallback={<p>Loading…</p>}>
        <RequestTime />
      </Suspense>
    </main>
  );
}
