import { useState, useEffect, useContext } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/auth-context/AuthContextProvider";

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);
  const [users, setUsers] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const fetchUers = async () => {
      const response = await fetch("https://digiration-api.onrender.com/users");
      const data = await response.json();
      setUsers(data);
    };
    fetchUers();
  }, []);

  const login = (data) => {
    const existingUser = users.find(
      (user) => user.email === data.email && user.password === data.password,
    );
    if (existingUser && existingUser.role === "user") {
      localStorage.setItem("loggedInUser", JSON.stringify(existingUser));
      setUser(existingUser);
      navigate("/user-home");
    } else if (existingUser && existingUser.role === "village-admin") {
      localStorage.setItem("loggedInUser", JSON.stringify(existingUser));
      setUser(existingUser);
      navigate("/village-admin-home");
    } else if (existingUser && existingUser.role === "admin") {
      localStorage.setItem("loggedInUser", JSON.stringify(existingUser));
      setUser(existingUser);
      navigate("/admin-home");
    } else {
      console.log("Invalid credentials");
    }
  };

  return (
    <>
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
        <div className="col-lg-3 card-background rounded shadow p-4 mb-5">
          <div>
            <h3 className="text-center primary-text fw-bold">Login</h3>
          </div>
          <form
            className=""
            onSubmit={handleSubmit(login)}
          >
            <p className="form-label">Email</p>
            <input className="form-input"
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email" },
              })}
            />
            <p>{errors.email?.message}</p>
            <p className="form-label">Password</p>
            <input
              className="form-input"
              type="password"
              {...register("password", {
                required: "Password is required",
              })}
            />
            <p>{errors.password?.message}</p>
            <button className="primary-button w-100" type="submit">Submit</button>
            <p className="mt-3 mb-0 secondary-text text-center">
              Don't have an account? <Link className="text-decoration-none primary-text" to="/register">Register</Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}
