// Invisible jump target placed right before a page section, so external
// links (e.g. Google Ads sitelinks) can deep-link to it with a URL hash
// like /property/carresaintlouis#floor-plans without renaming the ids that
// the property navs already rely on.
const SectionAnchor = ({ id }) => (
  <span
    id={id}
    aria-hidden="true"
    style={{ display: "block", height: 0, overflow: "hidden" }}
  />
);

export default SectionAnchor;
