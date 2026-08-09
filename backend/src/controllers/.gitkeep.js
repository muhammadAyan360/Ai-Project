// Controllers live here.
// Each controller file handles request/response logic for one resource.
//
// Example — src/controllers/userController.js:
//
// export const getUsers = async (req, res, next) => {
//   try {
//     const users = await User.find();
//     res.json({ success: true, data: users });
//   } catch (err) {
//     next(err);   // forward to errorHandler middleware
//   }
// };
