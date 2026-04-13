import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const BookCar: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    
    if (id) {
      navigate(`/cars/${id}`, { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  }, [id, navigate]);

  return null; 
};

export default BookCar;
