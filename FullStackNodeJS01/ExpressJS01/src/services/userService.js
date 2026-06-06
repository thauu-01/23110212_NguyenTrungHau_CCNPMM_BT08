require('dotenv').config();
const User = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const saltRounds = 10;
const createUserService = async (name, email, password) => {
  try {
    //check user exist
    const user = await User.findOne({ email });
    if (user) {
      console.log(`>>> user exist, chọn 1 email khác: ${email}`);
      return {
        EC: 1,
        EM: "Email đã tồn tại, vui lòng chọn một email khác!"
      };
    }
    //hash user password
    const hashPassword = await bcrypt.hash(password, saltRounds)
    //save user to database
    let result = await User.create({
      name: name,
      email: email,
      password: hashPassword,
      role: "user"
    })
    return {
      EC: 0,
      DT: result,
      EM: "Tạo tài khoản thành công!"
    };
  } catch (error) {
    console.log(error);
    return {
      EC: 2,
      EM: "Lỗi hệ thống hoặc lỗi lưu trữ cơ sở dữ liệu!"
    };
  }
}
const loginService = async (email1, password) => {
  try {
    //fetch user by email
    const user = await User.findOne({ email: email1 });
    if (user) {
      //compare password
      const isMatchPassword = await bcrypt.compare(password, user.password);
      if (!isMatchPassword) {
        return {
          EC: 2,
          EM: "Email/Password không hợp lệ"
        }
      } else {
        //create an access token and refresh token
        const payload = {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role
        }
        const access_token = jwt.sign(
          payload,
          process.env.JWT_SECRET,
          {
            expiresIn: '15m' // short-lived access token
          }
        )
        const refresh_token = jwt.sign(
          payload,
          process.env.JWT_SECRET,
          {
            expiresIn: '7d' // longer-lived refresh token
          }
        )
        return {
          EC: 0,
          access_token,
          refresh_token,
          user: {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role
          }
        };
      }
    } else {
      return {
        EC: 1,
        EM: "Email/Password không hợp lệ"
      }
    }
  } catch (error) {
    console.log(error);
    return null;
  }
}
const getUserService = async () => {
  try {
    let result = await User.find({}).select("-password");
    return {
      EC: 0,
      DT: result,
      EM: "Success"
    };
  } catch (error) {
    console.log(error);
    return {
      EC: 1,
      DT: null,
      EM: "Failed to fetch users"
    };
  }
}
const updateUserService = async (userId, name) => {
  try {
    const user = await User.findByIdAndUpdate(userId, { name }, { new: true }).select("-password");
    if (!user) {
      return { EC: 1, DT: null, EM: "User not found" };
    }
    return { EC: 0, DT: user, EM: "User updated successfully" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error updating user" };
  }
}
module.exports = {
  createUserService, loginService, getUserService, updateUserService
}
