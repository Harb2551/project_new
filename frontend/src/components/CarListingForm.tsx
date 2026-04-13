import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { CarFormData } from "../types";
import { handleApiError } from "../services/api";

const LOCATIONS = ["Edinburgh", "New York", "San Francisco"];
const TRANSMISSIONS = ["Automatic", "Manual"];
const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid"];
export const DEFAULT_SAMPLE_IMAGE = "/assets/sample/car-sample.jpg";
const FIELD_CLASS =
  "w-full px-3 py-2 border border-cruzo-gray rounded-lg bg-cruzo-gray text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent";
const READ_ONLY_FIELD_CLASS =
  "w-full px-3 py-2 border border-cruzo-gray rounded-lg bg-cruzo-gray text-cruzo-lightgray";

export const buildCarTitle = (make?: string, model?: string) =>
  [make?.trim(), model?.trim()].filter(Boolean).join(" ");

export const createDefaultCarForm = (): CarFormData => ({
  title: "",
  description: "",
  location: "",
  make: "",
  model: "",
  edition: "",
  images: [DEFAULT_SAMPLE_IMAGE],
  features: {
    seats: 5,
    transmission: "Automatic",
    fuelType: "Petrol",
    safety: [],
    connectivity: [],
  },
  available: true,
});

interface CarListingFormProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  submittingLabel: string;
  initialForm: CarFormData;
  loading: boolean;
  onSubmit: (data: CarFormData) => Promise<void>;
  onCancel: () => void;
  showReadOnlyTitle?: boolean;
}

const CarListingForm: React.FC<CarListingFormProps> = ({
  title,
  subtitle,
  submitLabel,
  submittingLabel,
  initialForm,
  loading,
  onSubmit,
  onCancel,
  showReadOnlyTitle = false,
}) => {
  const [form, setForm] = useState<CarFormData>(initialForm);
  const [safetyInput, setSafetyInput] = useState("");
  const [connectivityInput, setConnectivityInput] = useState("");

  useEffect(() => {
    setForm(initialForm);
    setSafetyInput("");
    setConnectivityInput("");
  }, [initialForm]);
  const generatedTitle = useMemo(
    () => buildCarTitle(form.make, form.model),
    [form.make, form.model]
  );

  const setField = <K extends keyof CarFormData>(key: K, value: CarFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setFeature = <K extends keyof NonNullable<CarFormData["features"]>>(
    key: K,
    value: NonNullable<CarFormData["features"]>[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      features: { ...prev.features, [key]: value },
    }));
  };

  const addTag = (
    field: "safety" | "connectivity",
    value: string,
    setter: (v: string) => void
  ) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const current = form.features?.[field] ?? [];
    if (!current.includes(trimmed)) {
      setFeature(field, [...current, trimmed]);
    }
    setter("");
  };

  const removeTag = (field: "safety" | "connectivity", tag: string) => {
    setFeature(
      field,
      (form.features?.[field] ?? []).filter((currentTag) => currentTag !== tag)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const make = form.make?.trim();
    const model = form.model?.trim();

    if (!make || !model) {
      toast.error("Add both make and model.");
      return;
    }

    try {
      await onSubmit({
        ...form,
        make,
        model,
        title: buildCarTitle(make, model),
        images:
          form.images && form.images.length > 0
            ? form.images
            : [DEFAULT_SAMPLE_IMAGE],
        available: form.available ?? true,
        features: {
          seats: form.features?.seats,
          transmission: form.features?.transmission ?? "Automatic",
          fuelType: form.features?.fuelType ?? "Petrol",
          safety: form.features?.safety ?? [],
          connectivity: form.features?.connectivity ?? [],
        },
      });
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  return (
    <div className="bg-cruzo-black min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
          <p className="text-cruzo-lightgray">{subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Section title="Basic Info">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Make"
                required
                hint="Brand name, like Audi, Toyota, or BMW."
              >
                <input
                  className={FIELD_CLASS}
                  placeholder="e.g. Audi"
                  value={form.make ?? ""}
                  onChange={(e) => setField("make", e.target.value)}
                  required
                />
              </Field>
              <Field label="Location" required>
                <select
                  className={FIELD_CLASS}
                  title="Select car location"
                  aria-label="Select car location"
                  value={form.location}
                  onChange={(e) => setField("location", e.target.value)}
                  required
                >
                  <option value="">Select location</option>
                  {LOCATIONS.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label="Model"
                required
                hint="Model name, like A4, Camry, or X5."
              >
                <input
                  className={FIELD_CLASS}
                  placeholder="e.g. A4"
                  value={form.model ?? ""}
                  onChange={(e) => setField("model", e.target.value)}
                  required
                />
              </Field>
              <Field
                label="Year"
                hint="Enter the vehicle's model year, like 2021 or 2024."
              >
                <input
                  className={FIELD_CLASS}
                  type="number"
                  title="Enter model year"
                  placeholder="e.g. 2024"
                  min={1990}
                  max={new Date().getFullYear() + 1}
                  value={form.year ?? ""}
                  onChange={(e) =>
                    setField("year", e.target.value === "" ? undefined : Number(e.target.value))
                  }
                />
              </Field>
              <Field label="Edition">
                <input
                  className={FIELD_CLASS}
                  placeholder="e.g. Premium Plus"
                  value={form.edition ?? ""}
                  onChange={(e) => setField("edition", e.target.value)}
                />
              </Field>
              <Field label="Price per day ($)" required>
                <input
                  className={FIELD_CLASS}
                  type="number"
                  title="Enter price per day"
                  placeholder="e.g. 75"
                  min={1}
                  value={form.pricePerDay ?? ""}
                  onChange={(e) =>
                    setField(
                      "pricePerDay",
                      e.target.value === "" ? undefined : Number(e.target.value)
                    )
                  }
                  required
                />
              </Field>
            </div>

            {showReadOnlyTitle && (
              <Field label="Car title">
                <input
                  className={READ_ONLY_FIELD_CLASS}
                  title="Generated car title"
                  value={generatedTitle}
                  readOnly
                />
              </Field>
            )}

            <Field label="Description">
              <textarea
                className={`${FIELD_CLASS} resize-none`}
                rows={3}
                placeholder="Describe your car..."
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
              />
            </Field>
          </Section>

          <Section title="Features">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Seats">
                <input
                  className={FIELD_CLASS}
                  type="number"
                  title="Enter seat count"
                  placeholder="e.g. 5"
                  min={1}
                  max={12}
                  value={form.features?.seats ?? ""}
                  onChange={(e) =>
                    setFeature("seats", e.target.value === "" ? undefined : Number(e.target.value))
                  }
                />
              </Field>
              <Field label="Transmission">
                <select
                  className={FIELD_CLASS}
                  title="Select transmission"
                  aria-label="Select transmission"
                  value={form.features?.transmission ?? "Automatic"}
                  onChange={(e) => setFeature("transmission", e.target.value)}
                >
                  {TRANSMISSIONS.map((transmission) => (
                    <option key={transmission} value={transmission}>
                      {transmission}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Fuel Type">
                <select
                  className={FIELD_CLASS}
                  title="Select fuel type"
                  aria-label="Select fuel type"
                  value={form.features?.fuelType ?? "Petrol"}
                  onChange={(e) => setFeature("fuelType", e.target.value)}
                >
                  {FUEL_TYPES.map((fuelType) => (
                    <option key={fuelType} value={fuelType}>
                      {fuelType}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Safety features">
              <TagInput
                value={safetyInput}
                onChange={setSafetyInput}
                onAdd={() => addTag("safety", safetyInput, setSafetyInput)}
                tags={form.features?.safety ?? []}
                onRemove={(tag) => removeTag("safety", tag)}
                placeholder="e.g. Backup camera"
              />
            </Field>

            <Field label="Connectivity">
              <TagInput
                value={connectivityInput}
                onChange={setConnectivityInput}
                onAdd={() =>
                  addTag("connectivity", connectivityInput, setConnectivityInput)
                }
                tags={form.features?.connectivity ?? []}
                onRemove={(tag) => removeTag("connectivity", tag)}
                placeholder="e.g. Bluetooth"
              />
            </Field>
          </Section>

          <div className="flex flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 border border-cruzo-gray text-gray-300 rounded-lg hover:bg-cruzo-dark"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium"
            >
              {loading ? submittingLabel : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="bg-cruzo-dark rounded-lg border border-cruzo-gray p-6 space-y-4">
    <h2 className="text-lg font-semibold text-white border-b border-cruzo-gray pb-2">
      {title}
    </h2>
    {children}
  </div>
);

const Field: React.FC<{
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, required, hint, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-2">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    {children}
    {hint && <p className="mt-2 text-xs text-cruzo-lightgray">{hint}</p>}
  </div>
);

interface TagInputProps {
  value: string;
  onChange: (v: string) => void;
  onAdd: () => void;
  tags: string[];
  onRemove: (t: string) => void;
  placeholder?: string;
}

const TagInput: React.FC<TagInputProps> = ({
  value,
  onChange,
  onAdd,
  tags,
  onRemove,
  placeholder,
}) => (
  <div>
    <div className="flex gap-2">
      <input
        className={`${FIELD_CLASS} flex-1`}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onAdd();
          }
        }}
      />
      <button
        type="button"
        onClick={onAdd}
        className="px-4 py-2 border border-cruzo-gray bg-cruzo-gray text-gray-300 rounded-lg hover:bg-cruzo-dark text-sm"
      >
        Add
      </button>
    </div>
    {tags.length > 0 && (
      <div className="flex flex-wrap gap-2 mt-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 bg-purple-900/40 text-purple-300 text-xs px-2 py-1 rounded-full"
          >
            {tag}
            <button
              type="button"
              onClick={() => onRemove(tag)}
              className="hover:text-white"
            >
              ✕
            </button>
          </span>
        ))}
      </div>
    )}
  </div>
);

export default CarListingForm;
