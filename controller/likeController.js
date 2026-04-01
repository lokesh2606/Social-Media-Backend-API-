import account_model from "../models/accountmodel.js"
import { post_model } from "../models/post_model.js"

//Like OR UNLIKE
export const likeUnlike = async (req, res) => {
  try {
    const id = req.params.id;
    const my_id = req.user._id.toString();
    //console.log("POST ID:", req.params.id);

    const post = await post_model.findById(id);
    if (!post) {
      return res.json({ message: "Invalid Id / Post Doesn't Exist" });
    }

    if (post.user.toString() === my_id) {
      return res.json({ message: "Cannot like your own post" });
    }

    const account = await account_model
      .findById(my_id)
      .select("following");

    // Check if following
    const isFollowing = account.following.some(
      (i) => i.user.toString() === post.user.toString()
    );

    if (!isFollowing) {
      return res.json({
        message: "You are not following the owner of the post",
      });
    }

    // Check already liked
    const alreadyLiked = post.likes.some(
      (i) => i.user.toString() === my_id
    );

    if (alreadyLiked) {
      //  UNLIKE
      post.likes = post.likes.filter(
        (i) => i.user.toString() !== my_id
      );

      await post.save();
      return res.json({ message: "Post Unliked" });
    }

    //  LIKE
    post.likes.push({ user: my_id });

    await post.save();
    return res.json({ message: "Post Liked" });

  } catch (error) {
    return res.json({
      message: "Unable to like/unlike the post",
      error: error.message,
    });
  }
};
// GET LIKES OF A POST
export const getLikesOfPost = async (req, res) => {
  try {
    const id = req.params.id;

    const requested_account = await account_model
      .findById(req.user._id)
      .select("following");

    const post = await post_model
      .findById(id)
      .select("user likes")
      .populate("likes.user", "username -_id"); // ✅ FIX

    if (!post) {
      return res.json({ message: "Invalid id / post not available" });
    }

    // check following
    const isFollowing = requested_account.following.some(
      (i) => i.user.toString() === post.user.toString()
    );

    if (!isFollowing) {
      return res.json({
        message: "You are not following this user",
      });
    }

    return res.json({ users: post.likes });

  } catch (error) {
    return res.json({
      message: "Unable to get likes of the post",
      error: error.message,
    });
  }
};