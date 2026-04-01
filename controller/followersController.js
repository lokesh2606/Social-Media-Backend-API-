import account_model from "../models/accountmodel.js";


export const follow = async (req, res) => {
  try {
    const to_follow_id = req.params.id;
    const my_id = req.user._id.toString();

    if (!to_follow_id) {
      return res.json({ message: "Id required" });
    }

    if (to_follow_id === my_id) {
      return res.json({ message: "You cannot follow yourself" });
    }

    const to_follow_account = await account_model.findById(to_follow_id);
    if (!to_follow_account) {
      return res.json({ message: "Invalid ID" });
    }

    const account = await account_model.findById(my_id);

    // ✅ check already following
    const alreadyFollowing = account.following.some(
      (i) => i.user.toString() === to_follow_id
    );

    if (alreadyFollowing) {
      // ❌ UNFOLLOW
      account.following = account.following.filter(
        (i) => i.user.toString() !== to_follow_id
      );

      to_follow_account.followers = to_follow_account.followers.filter(
        (i) => i.user.toString() !== my_id
      );
    } else {
      // ✅ FOLLOW
      account.following.push({ user: to_follow_id });
      to_follow_account.followers.push({ user: my_id });
    }

    await account.save();
    await to_follow_account.save();

    return res.json({
      message: alreadyFollowing ? "User Unfollowed" : "User Followed",
    });
  } catch (error) {
    return res.json({
      message: "Unable to follow/unfollow users",
      error: error.message,
    });
  }
};

//Followers:
export const followers = async (req, res) => {
  try {
    const user = await account_model
      .findById(req.user._id)
      .populate("followers.user", "username -_id");

    return res.json({
      followers: user.followers
    });
  } catch (error) {
    return res.json({
      message: "Error fetching followers",
      error: error.message,
    });
  }
};

//Following
export const following = async (req, res) => {
  try {
    const user = await account_model
      .findById(req.user._id)
      .populate("following.user", "username -_id");

    return res.json({
      following: user.following
    });
  } catch (error) {
    return res.json({
      message: "Error fetching following",
      error: error.message,
    });
  }
};