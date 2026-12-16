// Helpers shared by the API route files.
export const send = (result) => Response.json(result.body, { status: result.status });

export const unauthorized = () =>
  Response.json({ success: false, message: "Please log in first" }, { status: 401 });

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}
