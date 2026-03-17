function LineItemsEditor({ items, onChange }) {
  const updateItem = (index, field, value) => {
    const nextItems = items.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: value } : item
    );
    onChange(nextItems);
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        name: "",
        quantity: 1,
        unitPrice: 0,
        taxPercent: 0,
      },
    ]);
  };

  const removeItem = (index) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={index} className="grid gap-3 rounded-2xl border border-slate-200 p-4 md:grid-cols-5">
          <input
            type="text"
            value={item.name}
            onChange={(event) => updateItem(index, "name", event.target.value)}
            placeholder="Item name"
            className="rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-brand-500"
          />
          <input
            type="number"
            value={item.quantity}
            onChange={(event) => updateItem(index, "quantity", event.target.value)}
            placeholder="Quantity"
            className="rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-brand-500"
          />
          <input
            type="number"
            value={item.unitPrice}
            onChange={(event) => updateItem(index, "unitPrice", event.target.value)}
            placeholder="Unit price"
            className="rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-brand-500"
          />
          <input
            type="number"
            value={item.taxPercent}
            onChange={(event) => updateItem(index, "taxPercent", event.target.value)}
            placeholder="Tax %"
            className="rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-brand-500"
          />
          <button
            type="button"
            onClick={() => removeItem(index)}
            className="rounded-xl bg-rose-100 px-3 py-3 text-sm font-semibold text-rose-700"
          >
            Remove
          </button>
        </div>
      ))}

      <button type="button" onClick={addItem} className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">
        Add Item
      </button>
    </div>
  );
}

export default LineItemsEditor;
