import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authApi, handleApiError } from "../services/api";
import InlineAlert from "./InlineAlert";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: { id: string; name: string; email: string }) => void;
  promptMessage?: string | null;
}

const INPUT_CLASS =
  "w-full border border-cruzo-gray rounded-lg p-2 bg-cruzo-gray text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent";

type AuthField = "name" | "email" | "password";

const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  promptMessage,
}) => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<AuthField, string>>>({});

  useEffect(() => {
    if (isOpen) {
      setMode("login");
      setName("");
      setEmail("");
      setPassword("");
      setFieldErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const clearFieldError = (field: AuthField) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const getInputClass = (field: AuthField) =>
    `${INPUT_CLASS} ${fieldErrors[field] ? "border-red-500 focus:ring-red-500" : ""}`.trim();

  const setAuthError = (field: AuthField, message: string) => {
    setFieldErrors({ [field]: message });
  };

  const handleModeChange = (nextMode: "login" | "signup") => {
    setMode(nextMode);
    setFieldErrors({});
  };

  const submit = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    const nextErrors: Partial<Record<AuthField, string>> = {};

    if (mode === "signup" && !trimmedName) {
      nextErrors.name = "Enter your name.";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Enter your email.";
    }

    if (!trimmedPassword) {
      nextErrors.password = "Enter your password.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    try {
      setLoading(true);
      setFieldErrors({});

      const user =
        mode === "signup"
          ? await authApi.signup(trimmedName, trimmedEmail, trimmedPassword)
          : await authApi.login(trimmedEmail, trimmedPassword);

      onAuthSuccess(user);
      onClose();
    } catch (e: any) {
      const message = handleApiError(e);
      const status = e?.response?.status;

      if (status === 400 || status === 401) {
        const normalizedMessage = message.toLowerCase();

        if (mode === "login") {
          if (normalizedMessage.includes("email")) {
            setAuthError("email", message);
          } else {
            setAuthError("password", message);
          }
        } else if (normalizedMessage.includes("name")) {
          setAuthError("name", message);
        } else if (normalizedMessage.includes("password")) {
          setAuthError("password", message);
        } else {
          setAuthError("email", message);
        }
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-cruzo-dark rounded-xl shadow-xl w-full max-w-md p-5 sm:p-6 border border-cruzo-gray max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">
            {mode === "login" ? "Log in" : "Sign up"}
          </h3>
          <button
            onClick={onClose}
            aria-label="Close authentication modal"
            title="Close"
            className="text-cruzo-lightgray hover:text-white"
          >
            ✕
          </button>
        </div>

        {promptMessage && (
          <InlineAlert
            variant="info"
            message={promptMessage}
            compact
            className="mb-3"
          />
        )}

        {mode === "signup" && (
          <div className="mb-3">
            <label htmlFor="auth-name" className="block text-sm font-medium text-gray-300 mb-1">
              Name
            </label>
            <input
              id="auth-name"
              autoComplete="off"
              title="Name"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => {
                clearFieldError("name");
                setName(e.target.value);
              }}
              className={getInputClass("name")}
            />
            {fieldErrors.name && (
              <p className="mt-1 text-sm text-red-400">{fieldErrors.name}</p>
            )}
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="auth-email" className="block text-sm font-medium text-gray-300 mb-1">
            Email
          </label>
          <input
            id="auth-email"
            autoComplete="email"
            type="email"
            title="Email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => {
              clearFieldError("email");
              setEmail(e.target.value);
            }}
            className={getInputClass("email")}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-sm text-red-400">{fieldErrors.email}</p>
          )}
        </div>

        <div className="mb-4">
          <label htmlFor="pw" className="block text-sm font-medium text-gray-300 mb-1">
            Password
          </label>
          <input
            id="pw"
            type="text"
            title="Password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              clearFieldError("password");
              setPassword(e.target.value);
            }}
            className={`${getInputClass("password")} input-password`}
          />
          {fieldErrors.password && (
            <p className="mt-1 text-sm text-red-400">{fieldErrors.password}</p>
          )}
        </div>

        <button
          disabled={loading}
          onClick={submit}
          className="w-full bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-60"
        >
          {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>

        <div className="mt-4 text-center text-sm text-cruzo-lightgray">
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button
                onClick={() => handleModeChange("signup")}
                className="text-purple-400 font-semibold hover:text-purple-300"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => handleModeChange("login")}
                className="text-purple-400 font-semibold hover:text-purple-300"
              >
                Log in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
