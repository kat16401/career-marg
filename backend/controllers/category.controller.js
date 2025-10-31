import Category from "../models/category.model.js";

export const addNewCategory = async (req, res) => {
  try {
    const { name, description } = req?.body;

    console.log(name, description);
    if (!name) {
      return res.status(422).send("Please Enter a Category Name");
    }
    if (!description) {
      return res.status(422).send("Please Enter a Category Description");
    }

    await Category.create({ name, description });
    res.status(201).send("Category Saved Successfully");
  } catch (error) {
    console.log(`Something went wrong: ${error}`);
    res.status(500).send("Server Error");
  }
};

export const getAllCategory = async (req, res) => {
  try {
    const data = await Category.find({});
    res.status(200).json({
      data,
      count: data.length,
      msg: "Category fetched successfully",
    });
  } catch (error) {
    console.log(`Something went wrong: ${error}`);
    res.status(500).send("Server Error");
  }
};

export const deleteCategory = async (req, res) => {
  const { id } = req?.params;
  try {
    const isExist = await Category.findOne({ _id: id });
    if (isExist) {
      await Category.deleteOne({ _id: isExist?._id });
      res.status(200).send("Category Delete Successfully");
    }
  } catch (error) {
    console.log(`Something went wrong: ${error}`);
    res.status(500).send("Server Error");
  }
};

export const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  try {
    const updated = await Category.findByIdAndUpdate(
      id,
      { name, description },
      { new: true }
    );
    res.status(200).json(updated);
  } catch (error) {
    console.log(`Something went wrong: ${error}`);
    res.status(500).send("Server Error");
  }
};
