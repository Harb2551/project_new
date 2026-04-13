import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { carsApi, handleApiError } from "../services/api";
import type { CarFormData } from "../types";
import CarListingForm, {
  createDefaultCarForm,
} from "../components/CarListingForm";
import Loading from "../components/Loading";
import InlineAlert from "../components/InlineAlert";

const EditCar: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState<CarFormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    const loadCar = async () => {
      if (!id) {
        setError("Car not found.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const car = await carsApi.getById(id);
        if (car.ownerId !== user.id) {
          setError("You can only edit your own car.");
          setLoading(false);
          return;
        }

        const defaultForm = createDefaultCarForm();
        setForm({
          ...defaultForm,
          title: car.title,
          description: car.description,
          pricePerDay: car.pricePerDay,
          location: car.location,
          edition: car.edition ?? "",
          year: car.year,
          make: car.make ?? "",
          model: car.model ?? "",
          images: car.images?.length ? car.images : defaultForm.images,
          features: {
            seats: car.features?.seats ?? defaultForm.features?.seats,
            transmission:
              car.features?.transmission ?? defaultForm.features?.transmission,
            fuelType: car.features?.fuelType ?? defaultForm.features?.fuelType,
            safety: car.features?.safety ?? [],
            connectivity: car.features?.connectivity ?? [],
          },
          available: car.available,
        });
      } catch (err) {
        setError(handleApiError(err));
      } finally {
        setLoading(false);
      }
    };

    loadCar();
  }, [id, navigate, user]);

  const initialForm = useMemo(() => form ?? createDefaultCarForm(), [form]);

  const handleSubmit = async (data: CarFormData) => {
    if (!id) return;

    setSaving(true);

    try {
      await carsApi.update(id, data);
      toast.success("Car updated successfully.");
      navigate("/my-cars");
    } catch (err) {
      toast.error(handleApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-cruzo-black min-h-screen flex items-center justify-center">
        <Loading size="lg" text="Loading car details..." />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="bg-cruzo-black min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <InlineAlert message={error || "Car not found."} />
        </div>
      </div>
    );
  }

  return (
    <CarListingForm
      title="Edit Car"
      subtitle="Update your listing details."
      submitLabel="Save Changes"
      submittingLabel="Saving..."
      initialForm={initialForm}
      loading={saving}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/my-cars")}
    />
  );
};

export default EditCar;
