import account_model from "../models/accountmodel.js";
import { post_model } from "../models/post_model.js";

//ADD COMMENTS
export const addComment = async (req, res) => {
  try {
    const post_id = req.params.id;
    const { text } = req.body;
    const my_id = req.user._id.toString();

    if (!text) {
      return res.json({ message: "Comment cannot be empty" });
    }

    const post = await post_model.findById(post_id).select("user comments");

    if (!post) {
      return res.json({ message: "Post not found" });
    }

    if (post.user.toString() === my_id) {
      return res.json({ message: "Cannot comment on your own post" });
    }

    const account = await account_model.findById(my_id).select("following");

    const isFollowing = account.following.some(
      (i) => i.user.toString() === post.user.toString()
    );

    if (!isFollowing) {
      return res.json({
        message: "You must follow the user to comment",
      });
    }


    post.comments.push({
      user: my_id,
      text: text.trim(),
    });

    await post.save();

    return res.json({ message: "Comment added successfully" });

  } catch (error) {
    return res.json({
      message: "Unable to add comment",
      error: error.message,
    });
  }
};

// GET COMMENTS
export const getComments = async (req, res) => {
  try {
    const post_id = req.params.id;

    const post = await post_model
      .findById(post_id)
      .select("comments")
      .populate("comments.user", "username -_id");

    if (!post) {
      return res.json({ message: "Post not found" });
    }

    const comments = post.comments.map((c) => ({
      username: c.user.username,
      text: c.text,
    }));

    return res.json({ comments });

  } catch (error) {
    return res.json({
      message: "Unable to fetch comments",
      error: error.message,
    });
  }
};

//DELETE COMMENTS
export const deleteComment = async (req, res) => {
  try {
    const post_id = req.params.postId;
    const comment_id = req.params.commentId;
    const my_id = req.user._id.toString();

    const post = await post_model.findById(post_id);

    if (!post) {
      return res.json({ message: "Post not found" });
    }

    const comment = post.comments.id(comment_id);

    if (!comment) {
      return res.json({ message: "Comment not found" });
    }

    // only owner can delete
    if (comment.user.toString() !== my_id) {
      return res.json({ message: "Not authorized" });
    }

    comment.deleteOne();
    await post.save();

    return res.json({ message: "Comment deleted" });

  } catch (error) {
    return res.json({
      message: "Unable to delete comment",
      error: error.message,
    });
  }
};