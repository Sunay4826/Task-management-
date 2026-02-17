import { useEffect } from "react";
import { useForm } from "react-hook-form";

const ProfileForm = ({ user, onUpdate, loading, compact = false }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      password: ""
    }
  });

  useEffect(() => {
    reset({
      name: user?.name || "",
      email: user?.email || "",
      password: ""
    });
  }, [user, reset]);

  const submit = async (values) => {
    const payload = {
      name: values.name?.trim(),
      email: values.email?.trim(),
      password: values.password || undefined
    };

    if (!payload.password) delete payload.password;
    await onUpdate(payload);
    reset({ ...values, password: "" });
  };

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className={`section-card fade-up ${compact ? "space-y-2 p-4" : "space-y-3"}`}
    >
      <h2 className="text-base font-bold text-slate-900">Profile</h2>
      {!compact && <p className="text-sm text-slate-500">Keep your account information up to date.</p>}

      <div>
        <input
          {...register("name", {
            required: "Name is required",
            minLength: { value: 2, message: "Name must be at least 2 characters" }
          })}
          type="text"
          placeholder="Name"
          className="field"
        />
        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
      </div>

      <div>
        <input
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /[^\s@]+@[^\s@]+\.[^\s@]+/,
              message: "Enter a valid email"
            }
          })}
          type="email"
          placeholder="Email"
          className="field"
        />
        {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
      </div>

      <div>
        <input
          {...register("password", {
            minLength: {
              value: 6,
              message: "Password must be at least 6 characters"
            }
          })}
          type="password"
          placeholder="New password (optional)"
          className="field"
        />
        {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`btn-primary disabled:opacity-70 ${compact ? "px-3 py-2 text-xs" : ""}`}
      >
        {loading ? "Updating..." : "Update Profile"}
      </button>
    </form>
  );
};

export default ProfileForm;
