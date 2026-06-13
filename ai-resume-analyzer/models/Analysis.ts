import { Schema, model, models } from "mongoose";

const SkillSchema = new Schema(
  {
    name: { type: String, required: true },
    score: { type: Number, required: true },
  },
  { _id: false }
);

const AnalysisSchema = new Schema(
  {
    resumeId: {
      type: Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
      unique: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    summary: {
      type: String,
      required: true,
    },
    experienceLevel: {
      type: String,
      required: true,
    },
    strengths: [{ type: String, required: true }],
    weaknesses: [{ type: String, required: true }],
    suggestions: [{ type: String, required: true }],
    skills: [SkillSchema],
    recommendedRoles: [{ type: String, required: true }],
    keywordsFound: [{ type: String, required: true }],
    keywordsMissing: [{ type: String, required: true }],
  },
  { timestamps: true }
);

const Analysis = models.Analysis || model("Analysis", AnalysisSchema);
export default Analysis;
