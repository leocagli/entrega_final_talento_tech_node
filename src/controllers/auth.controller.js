import * as authService from "../services/auth.service.js";

export const login = (req, res, next) => {
  try {
    const token = authService.login(req.body);
    res.status(200).json({ token });
  } catch (error) {
    next(error);
  }
};
