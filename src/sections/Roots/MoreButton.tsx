import { tr } from '../../i18n';

/** "+N" opens a folded branch; "−" folds it again. */
export function MoreButton({ more, color, onClick }: { more: number; color: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className="rt-more mono"
      style={{ '--c': color } as React.CSSProperties}
      aria-expanded={more === 0}
      aria-label={more ? tr(`Show ${more} more`, `再顯示 ${more} 個字`) : tr('Show fewer', '收合')}
      onClick={onClick}
    >
      {more ? `+${more}` : '−'}
    </button>
  );
}
