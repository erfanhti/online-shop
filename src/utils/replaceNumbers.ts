type Numeric = string | number | undefined | null;

const e2p = (s: Numeric): string | undefined => {
  if (s === null || s === undefined) return undefined;
  return s.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
};

const p2e = (s: Numeric): string | undefined => {
  if (s === null || s === undefined) return undefined;
  return s
    .toString()
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString());
};

const sp = (number: Numeric): string | undefined => {
  if (number === null || number === undefined) return undefined;

  const englishStr = p2e(number) ?? "";

  const separatedNumber = englishStr.match(/(\d+?)(?=(\d{3})+(?!\d)|$)/g);

  if (!separatedNumber) return undefined;

  const joinedNumber = separatedNumber.join(",");
  return e2p(joinedNumber);
};

const randomNumber = (): number => {
  return Math.floor(1000000000 + Math.random() * 9000000000);
};

export { e2p, p2e, sp, randomNumber };
