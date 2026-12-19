export type Wish = { id: string; text: string; url: string | null };

export function WishText({ wish }: { wish: Wish }) {
  return (
    <p className="min-w-0 flex-1 basis-48 wrap-anywhere">
      {wish.text}
      {wish.url && (
        <>
          {" "}
          <a href={wish.url} target="_blank" rel="noopener noreferrer nofollow" className="text-highlight underline underline-offset-4">
            See link ({new URL(wish.url).hostname.replace(/^www\./, "")})
          </a>
        </>
      )}
    </p>
  );
}
