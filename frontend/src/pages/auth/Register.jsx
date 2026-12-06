import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

const Register = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    setMessage("");

    try {

      const users = await fetch("https://digiration-api.onrender.com/users")
      const userData = await users.json();
      const existingUser = userData.find((user) => user.email === data.email);

      if (existingUser) {
        setMessage("User already exists. Please use a different email.");
        return;
      }

      const response = await fetch("https://digiration-api.onrender.com/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, role: "user" }),
      });

      if (!response.ok) {
        throw new Error(`Registration request failed (${response.status})`);
      }

      setTimeout(() => {
        navigate("/");
      }, 2000); // Navigate after 2 seconds
      // reset(); // Reset the form fields
      setMessage("Registration successful. You can now log in.");
    } catch (error) {
      console.error("Registration failed:", error);
      setMessage("Registration failed. Please try again.");
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <div className="col-lg-3 card-background rounded shadow p-4 mb-5">
        <div>
          <h3 className="text-center primary-text fw-bold">Register</h3>
        </div>
        <form className="" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <p className="form-label">Name</p>
            <input
              className="form-input"
              id="name"
              {...register("name", { required: "Name is required" })}
            />
            <p role="alert">{errors.name?.message}</p>
          </div>

          <div>
            <p className="form-label">Email</p>
            <input
            className="form-input"
              id="email"
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: "Enter a valid email address",
                },
              })}
            />
            <p role="alert">{errors.email?.message}</p>
          </div>

          <div>
            <p className="form-label">Password</p>
            <input
            className="form-input"
              id="password"
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
            />
            <p role="alert">{errors.password?.message}</p>
          </div>

          <div>
            <p className="form-label">Village</p>
            <input
            className="form-input"
              id="village"
              {...register("village", { required: "Village is required" })}
            />
            <p role="alert">{errors.village?.message}</p>
          </div>

          <button className="primary-button w-100" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Registering..." : "Register"}
          </button>
        </form>

        {message && <p role="status">{message}</p>}
        <p className="mt-3 mb-0 secondary-text text-center">
             Already registered? <Link className="text-decoration-none primary-text" to="/">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
