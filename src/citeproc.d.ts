declare module 'citeproc' {
  type Item = import('./lib/citation-metadata').CitationItem;
  const CSL: {
    Engine: new (system: {
      retrieveLocale: (locale: string) => string;
      retrieveItem: (id: string) => Item;
    }, style: string, locale: string, forceLocale: boolean) => {
      setOutputFormat(format: 'html'): void;
      updateItems(ids: string[]): void;
      makeBibliography(): false | [unknown, string[]];
    };
  };
  export default CSL;
}
