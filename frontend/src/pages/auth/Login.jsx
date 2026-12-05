import { useState, useEffect, useContext } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import { AuthContext } from "../../context/auth-context/AuthContextProvider";

export default function Login() {
  const navigate = useNavigate();
  const {setUser} = useContext(AuthContext);
  const [users, setUsers] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  useEffect(() => {
    const fetchUers = async () => {
      const response = await fetch("http://localhost:3000/users")
      const data = await response.json()
      setUsers(data);
    }

    fetchUers();
  },[])

  const login = (data)=>{
    const existingUser = users.find((user) => user.email === data.email && user.password === data.password);
    if (existingUser && existingUser.role === "user") {
        localStorage.setItem("loggedInUser", JSON.stringify(existingUser));
        setUser(existingUser);
        navigate("/user-home");
    }
    else if (existingUser && existingUser.role === "village-admin") {
        localStorage.setItem("loggedInUser", JSON.stringify(existingUser));
        setUser(existingUser);
        navigate("/village-admin-home");
    }
    else if (existingUser && existingUser.role === "admin") {
        localStorage.setItem("loggedInUser", JSON.stringify(existingUser));
        setUser(existingUser);
        navigate("/admin-home");
    }
    else {
      console.log("Invalid credentials");
    }
  }

  return (
    <>
        <form onSubmit={handleSubmit(login)}>
        Email: <input
            {...register("email", {
            required: "Email is required",
            pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email" },
            })}
        />
        <p>{errors.email?.message}</p>

        Password: <input
            type="password"
            {...register("password", {
            required: "Password is required"
            })}
        />
        <p>{errors.password?.message}</p>

        <button type="submit">Submit</button>
        </form>
        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
    </>
  )
}