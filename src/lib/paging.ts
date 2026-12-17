// Clamp so a bad query string can't produce NaN or a huge page.
export function parsePaging(params: URLSearchParams, defaultPageSize = 50) {
  const page = Math.max(1, parseInt(params.get('page') ?? '1', 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, parseInt(params.get('pageSize') ?? String(defaultPageSize), 10) || defaultPageSize),
  );
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}
