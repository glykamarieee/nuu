const paths = {
  home: "M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5", menu: "M5 4v7a2.5 2.5 0 0 0 5 0V4M7.5 4v16M17 4c-2.200 1-3 3.500-3 7h3m0-7v16", bag: "M6 8h12l1 12H5L6 8Zm3 0V7a3 3 0 0 1 6 0v1",
  pin: "M12 21s6.500-6 6.500-11a6.500 6.500 0 0 0-13 0c0 5 6.500 11 6.500 11Zm0-8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z", chat: "M4 5h16v11H11l-4 4v-4H4V5Zm4 4h8M8 12h5", clock: "M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM12 7.500V12l3 2",
  paw: "M12 12c-2.500 0-5 2.500-5 5 0 1.500 1.200 2.200 2.500 2 1.500-.2 3.500-.2 5 0 1.300.2 2.500-.5 2.500-2 0-2.500-2.500-5-5-5ZM6 9.500v1M10 5.500v1.500M14 5.500v1.500M18 9.500v1", tag: "M4 12V4h8l8 8-8 8-8-8Zm4-4v.01", send: "M5 12h13M13 6.500 18.500 12 13 17.500", close: "M6 6l12 12M18 6 6 18", back: "M5 10h9a5 5 0 0 1 0 10h-3M5 10l4-4M5 10l4 4",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
