import User from "../models/user.model.js";

// user registration
export const register = async (req, res, next) => {
  try {
    const { name, username, email, password } = req.body;
    
    const existingUsername = await User.findOne({ username });

    if (existingUsername) {
      console.log("User with this username already exists:", username);
      return res.status(400).json({
        success: false,
        message: "User with this username already exists"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("User with this email already exists:", email);
      return res.status(400).json({
        success: false,
        message: "User with this email already exists"
      });
    }

    const user = await User.create({ 
        name, 
        username,
        email, 
        password 
    });
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user
    });
    console.log("User registered successfully:", user);
  } catch (error) {
    next(error);
  }
};

// user login
export const login = async(req, res, next)=>{
  try{
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (!user) {
      console.log("User not found with username:", username);
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const isPasswordValid = user.password === password;

    if (!isPasswordValid) {
      console.log("Invalid password for user:", username);
      return res.status(401).json({
        success: false,
        message: "Invalid password"
      });
    }

    res.status(200).json({
      success: true,
      message: "User logged in successfully",
      data: user
    });
    console.log("User logged in successfully:", user);
  } catch (error) {
    next(error);
  }
}