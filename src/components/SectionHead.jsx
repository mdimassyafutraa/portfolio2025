import PropTypes from 'prop-types';

/** Shared section heading: index and optional eyebrow, the title, an optional lead. */
const SectionHead = ({ index, eyebrow, title, lead, id }) => (
  <div className="mb-14 grid gap-6 lg:mb-20 lg:grid-cols-12 lg:items-end">
    <div className="lg:col-span-7" data-reveal="up">
      <p className="eyebrow">
        <span className="text-ink">{index}</span>
        <span className="h-px w-8 bg-line" />
        {eyebrow}
      </p>
      <h2 id={id} className="h-section mt-4">{title}</h2>
    </div>
    {lead && (
      <p className="max-w-[46ch] leading-relaxed text-muted lg:col-span-5" data-reveal="up" style={{ '--d': '120ms' }}>
        {lead}
      </p>
    )}
  </div>
);

SectionHead.propTypes = {
  index: PropTypes.string.isRequired,
  eyebrow: PropTypes.string,
  title: PropTypes.string.isRequired,
  lead: PropTypes.string,
  id: PropTypes.string,
};

export default SectionHead;
