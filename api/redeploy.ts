// Declared here because the project does not depend on @types/node.
declare const process: { env: { DEPLOY_HOOK_URL: string } };

export async function POST(): Promise<Response> {
  const res = await fetch(process.env.DEPLOY_HOOK_URL, { method: 'POST' });

  // Pass the hook's status through so a failed redeploy shows up in the schedule's execution history.
  return new Response(null, { status: res.status });
}
