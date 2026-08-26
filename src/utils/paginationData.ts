type TSearchParams = {
  page?: string | string[];
};

export async function paginationData(
  searchParams: Promise<TSearchParams>,
  limit: number = 10,
) {
  const { page } = await searchParams;
  const pageValue = Array.isArray(page) ? page[0] : page;
  const parsedPage = Number(pageValue);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const skip = (currentPage - 1) * limit;

  return { currentPage, skip, limit };
}
