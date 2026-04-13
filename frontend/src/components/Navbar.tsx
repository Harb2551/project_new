import { Link } from "react-router-dom";
import { Menu, X, User, ChevronDown, LogOut, LogIn, Calendar, Heart, Car, PlusCircle } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import AuthModal from "./AuthModal";
import { authApi } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState<string | null>(null);
  const { user, setUser } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleProfileMenu = () => {
    setIsProfileMenuOpen(!isProfileMenuOpen);
  };


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const openAuthModal = (
      event: Event
    ) => {
      const customEvent = event as CustomEvent<{ message?: string }>;
      setAuthPrompt(customEvent.detail?.message || null);
      setAuthOpen(true);
    };

    window.addEventListener("open-auth-modal", openAuthModal as EventListener);
    return () => {
      window.removeEventListener("open-auth-modal", openAuthModal as EventListener);
    };
  }, []);

  return (
    <nav className="bg-cruzo-black shadow-lg border-b border-cruzo-gray sticky top-0 z-50 md:z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CZ</span>
            </div>
            <span className="text-xl font-bold text-white">
              Cruzo
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-4">
            <div className="relative" ref={dropdownRef}>
              {user ? (
                <>
                  <button
                    onClick={toggleProfileMenu}
                    className="flex items-center space-x-2 p-2 text-gray-300 hover:text-white rounded-lg hover:bg-cruzo-dark"
                  >
                    <User className="w-5 h-5" />
                    <span className="text-sm font-medium">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-cruzo-dark rounded-lg shadow-lg border border-cruzo-gray py-2 z-50">
                      <div className="px-4 py-2 border-b border-cruzo-gray">
                        <p className="text-sm font-medium text-white">
                          {user.name}
                        </p>
                        <p className="text-xs text-cruzo-lightgray">{user.email}</p>
                      </div>
                      <Link
                        to="/bookings"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-cruzo-gray"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <Calendar className="w-4 h-4" />
                        My Bookings
                      </Link>
                      <Link
                        to="/wishlist"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-cruzo-gray"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <Heart className="w-4 h-4" />
                        My Wishlist
                      </Link>
                      <div className="border-t border-cruzo-gray my-2" />
                      <Link
                        to="/my-cars"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-cruzo-gray"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <Car className="w-4 h-4" />
                        My Cars
                      </Link>
                      <Link
                        to="/host-car"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-purple-400 hover:bg-cruzo-gray"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <PlusCircle className="w-4 h-4" />
                        Host a Car
                      </Link>
                      <div className="border-t border-cruzo-gray mt-2 pt-2">
                        <button
                          onClick={async () => {
                            try {
                              await authApi.logout();
                            } catch {
                              // sign out locally even if server call fails
                            } finally {
                              setUser(null);
                              setIsProfileMenuOpen(false);
                            }
                          }}
                          className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-cruzo-gray"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <button
                  onClick={() => {
                    setAuthPrompt(null);
                    setAuthOpen(true);
                  }}
                  className="flex items-center gap-2 p-2 text-gray-300 hover:text-white rounded-lg hover:bg-cruzo-dark"
                >
                  <LogIn className="w-5 h-5" />
                  <span className="text-sm font-medium">Log in</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile right side */}
          <div className="md:hidden flex items-center gap-2">
            {!user ? (
              /* Guest: show Log in button directly — no hamburger needed */
              <button
                onClick={() => {
                  setAuthPrompt(null);
                  setAuthOpen(true);
                }}
                className="flex items-center gap-2 p-2 text-gray-300 hover:text-white rounded-lg hover:bg-cruzo-dark"
              >
                <LogIn className="w-5 h-5" />
                <span className="text-sm font-medium">Log in</span>
              </button>
            ) : (
              /* Logged-in: show hamburger that becomes X */
              <button
                onClick={toggleMobileMenu}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                title={isMobileMenuOpen ? "Close menu" : "Open menu"}
                className="p-2 text-gray-300 hover:text-white transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Mobile menu — backdrop + content-height sheet */}
      {isMobileMenuOpen && user && (
        <>
          {/* Dim backdrop — tap to close */}
          <div
            className="md:hidden fixed inset-0 z-[59] bg-black/50"
            onClick={toggleMobileMenu}
          />

          {/* Sheet — only as tall as its content */}
          <div className="md:hidden fixed top-0 left-0 right-0 z-[60] bg-cruzo-black shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between px-4 h-16">
              <Link to="/" onClick={toggleMobileMenu} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">CZ</span>
                </div>
                <span className="text-xl font-bold text-white">Cruzo</span>
              </Link>
              <button
                onClick={toggleMobileMenu}
                aria-label="Close menu"
                title="Close menu"
                className="p-2 text-gray-300 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="border-t border-cruzo-gray" />

            {/* User info */}
            <div className="px-5 py-4">
              <p className="text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs text-cruzo-lightgray mt-0.5">{user.email}</p>
            </div>
            <div className="border-t border-cruzo-gray" />

            {/* Nav links */}
            <Link to="/bookings" onClick={toggleMobileMenu} className="flex items-center gap-3 px-5 py-3.5 text-gray-300 hover:bg-cruzo-dark">
              <Calendar className="w-4 h-4" /> My Bookings
            </Link>
            <Link to="/wishlist" onClick={toggleMobileMenu} className="flex items-center gap-3 px-5 py-3.5 text-gray-300 hover:bg-cruzo-dark">
              <Heart className="w-4 h-4" /> My Wishlist
            </Link>
            <div className="border-t border-cruzo-gray" />
            <Link to="/my-cars" onClick={toggleMobileMenu} className="flex items-center gap-3 px-5 py-3.5 text-gray-300 hover:bg-cruzo-dark">
              <Car className="w-4 h-4" /> My Cars
            </Link>
            <Link to="/host-car" onClick={toggleMobileMenu} className="flex items-center gap-3 px-5 py-3.5 text-purple-400 hover:bg-cruzo-dark">
              <PlusCircle className="w-4 h-4" /> Host a Car
            </Link>
            <div className="border-t border-cruzo-gray" />
            <button
              onClick={async () => {
                try { await authApi.logout(); } catch { /* sign out locally */ } finally {
                  setUser(null);
                  setIsMobileMenuOpen(false);
                }
              }}
              className="flex items-center gap-3 w-full text-left px-5 py-3.5 text-red-400 hover:bg-cruzo-dark"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
            <div className="border-t border-cruzo-gray" />
          </div>
        </>
      )}
      <AuthModal
        isOpen={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setAuthPrompt(null);
        }}
        onAuthSuccess={(u) => setUser(u)}
        promptMessage={authPrompt}
      />
    </nav>
  );
};

export default Navbar;
