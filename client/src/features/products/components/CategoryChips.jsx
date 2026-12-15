import { useTranslation } from "@/lib/i18n";

export function CategoryChips({ categories, totalCount, selectedType, onSelectType }) {
  const { t, categoryLabel } = useTranslation();

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
      <button
        type="button"
        onClick={() => onSelectType("")}
        className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition ${
          !selectedType
            ? "border-wine bg-wine text-white"
            : "border-line bg-white text-ink hover:border-wine/40"
        }`}
      >
        {t.categories.all}{" "}
        <span className={!selectedType ? "text-white/80" : "text-mute"}>{totalCount}</span>
      </button>

      {categories.map((cat) => {
        const active = selectedType === cat.type;
        return (
          <button
            key={cat.type}
            type="button"
            onClick={() => onSelectType(active ? "" : cat.type)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition ${
              active
                ? "border-wine bg-wine text-white"
                : "border-line bg-white text-ink hover:border-wine/40"
            }`}
          >
            {categoryLabel(cat.type)}{" "}
            <span className={active ? "text-white/80" : "text-mute"}>{cat.count}</span>
          </button>
        );
      })}
    </div>
  );
}
