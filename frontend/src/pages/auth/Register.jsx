import { useState } from 'react'
import { Link, useNavigate,  } from 'react-router-dom'
import { useForm } from 'react-hook-form'

const Register = () => {
    const navigate = useNavigate();
  const [message, setMessage] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async (data) => {
    setMessage('')

    try {
      const response = await fetch('http://localhost:3000/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, role: 'User' }),
      })

      if (!response.ok) {
        throw new Error(`Registration request failed (${response.status})`)
      }

      navigate('/');
      setMessage('Registration successful. You can now log in.')
    } catch (error) {
      console.error('Registration failed:', error)
      setMessage('Registration failed. Please try again.')
    }
  }

  return (
    <main>
      <h1>Register</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            {...register('name', { required: 'Name is required' })}
          />
          <p role="alert">{errors.name?.message}</p>
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: 'Enter a valid email address',
              },
            })}
          />
          <p role="alert">{errors.email?.message}</p>
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters',
              },
            })}
          />
          <p role="alert">{errors.password?.message}</p>
        </div>

        <div>
          <label htmlFor="village">Village</label>
          <input
            id="village"
            {...register('village', { required: 'Village is required' })}
          />
          <p role="alert">{errors.village?.message}</p>
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Registering...' : 'Register'}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
      <p>
        Already registered? <Link to="/">Log in</Link>
      </p>
    </main>
  )
}

export default Register
