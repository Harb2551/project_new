import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { carsApi, handleApiError } from "../services/api";
import type { CarFormData } from "../types";
import CarListingForm, {
  createDefaultCarForm,
} from "../components/CarListingForm";
import { useState, useEffect } from "react";

const HostCar: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleSubmit = async (form: CarFormData) => {
    setLoading(true);
    try {
      await carsApi.host(form);
      toast.success("Car hosted successfully.");
      navigate("/my-cars");
    } catch (err) {
      toast.error(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <CarListingForm
      title="Host Your Car"
      subtitle="Host your car and start earning."
      submitLabel="Submit"
      submittingLabel="Hosting..."
      initialForm={createDefaultCarForm()}
      loading={loading}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/my-cars")}
    />
  );
};

export default HostCar;
