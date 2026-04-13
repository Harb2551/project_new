import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CarDetails from "./pages/CarDetails";
import BookCar from "./pages/BookCar";
import Bookings from "./pages/Bookings";
import Wishlist from "./pages/Wishlist";
import HostCar from "./pages/HostCar";
import MyCars from "./pages/MyCars";
import EditCar from "./pages/EditCar";
import AppToaster from "./components/AppToaster";
import "./App.css";
import Footer from "./components/footer";
import { WishlistProvider } from "./contexts/WishlistContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Loading from "./components/Loading";

function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-cruzo-black flex items-center justify-center">
        <Loading size="lg" text="Loading..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cruzo-black flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cars/:id" element={<CarDetails />} />
          <Route path="/book/:id" element={<BookCar />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/host-car" element={<HostCar />} />
          <Route path="/edit-car/:id" element={<EditCar />} />
          <Route path="/my-cars" element={<MyCars />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <AppToaster />
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <WishlistProvider>
            <AppContent />
          </WishlistProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
