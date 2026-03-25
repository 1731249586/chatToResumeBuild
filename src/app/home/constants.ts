import {
  initialEducation,
  initialProfile,
  initialProject,
  initialWorkExperience,
} from "lib/redux/resumeSlice";
import type { Resume } from "lib/redux/types";
import { deepClone } from "lib/deep-clone";

export const END_HOME_RESUME: Resume = {
  profile: {
    name: "陈一",
    summary:
      "致力于打造用户喜爱的优质产品的软件工程师",
    email: "hello@gmail.com",
    phone: "123-456-7890",
    location: "广州",
    url: "linkedin.com/in/zhang-san",
  },
  workExperiences: [
    {
      company: "某科技有限公司",
      jobTitle: "软件工程师",
      date: "2023年5月 - 至今",
      descriptions: [
        "领导5人跨职能工程师团队开发搜索功能，使数千名日活用户能够搜索整个平台的内容",
        "创建精彩的首页产品演示动画，使注册率提升20%",
        "编写模块化、易于维护的清晰代码，确保100%测试覆盖率",
      ],
    },
    {
      company: "某某组织",
      jobTitle: "软件工程师实习生",
      date: "2022年夏季",
      descriptions: [
        "重构现有内容编辑器以支持移动端响应式，使移动用户参与度提升10%",
        "创建进度条帮助用户跟踪进度，使用户留存率提升15%",
        "发现并修复现有代码库中的5个bug，提升用户体验",
      ],
    },
    {
      company: "某某大学",
      jobTitle: "研究助理",
      date: "2021年夏季",
      descriptions: [
        "设计新的文本分类NLP算法，使准确率提升10%",
        "向20多名教师和学生汇报研究成果",
      ],
    },
  ],
  educations: [
    {
      school: "某某大学",
      degree: "计算机科学学士",
      major: "计算机科学与技术",
      date: "2019年9月 - 2023年5月",
      gpa: "3.8",
      ranking: "专业前5%",
      awards: "2022年教育黑客松第一名，2023年医疗科技竞赛第二名",
      descriptions: [
        "Web编程助教（2022-2023）",
        "课程：面向对象编程（A+）、Web编程（A+）、云计算（A）、机器学习导论（A-）、算法分析（A-）",
      ],
    },
  ],
  projects: [
    {
      project: "我的项目",
      date: "2023年春季",
      descriptions: [
        "创建并上线免费的简历制作Web应用，帮助数千名用户轻松创建专业简历并获得理想工作",
      ],
    },
  ],
  skills: {
    featuredSkills: [
      { skill: "HTML", rating: 4 },
      { skill: "CSS", rating: 4 },
      { skill: "Python", rating: 3 },
      { skill: "TypeScript", rating: 3 },
      { skill: "React", rating: 3 },
      { skill: "C++", rating: 2 },
    ],
    descriptions: [
      "技术：React Hooks、GraphQL、Node.js、SQL、Postgres、NoSql、Redis、REST API、Git",
      "软技能：团队合作、创意解决问题、沟通、学习心态、敏捷开发",
    ],
  },
  custom: {
    descriptions: [],
  },
};

export const START_HOME_RESUME: Resume = {
  profile: deepClone(initialProfile),
  workExperiences: END_HOME_RESUME.workExperiences.map(() =>
    deepClone(initialWorkExperience)
  ),
  educations: [deepClone(initialEducation)],
  projects: [deepClone(initialProject)],
  skills: {
    featuredSkills: END_HOME_RESUME.skills.featuredSkills.map((item) => ({
      skill: "",
      rating: item.rating,
    })),
    descriptions: [],
  },
  custom: {
    descriptions: [],
  },
};
