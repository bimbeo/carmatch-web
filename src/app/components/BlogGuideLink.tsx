export default function BlogGuideLink({ href, children, dark = false }: {
  href: `/blog/${string}`;
  children: string;
  dark?: boolean;
}) {
  return (
    <a href={href} className={`flex min-h-11 w-fit items-center py-2 text-sm font-bold leading-6 underline underline-offset-4 ${dark ? 'text-blue-200 hover:text-white' : 'text-brand-700 hover:text-brand-900'}`}>
      {children}
    </a>
  );
}
