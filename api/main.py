# -*- coding: utf-8 -*-
import os
import re
import json
from typing import List, Dict, Any, Optional
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from utils.email import send

load_dotenv()

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# LLM Model for conversation (friendly interviewer)
llm_chat = ChatOpenAI(
    model="MiniMax-M2.7",
    api_key=os.getenv("MINIMAX_API_KEY"),
    base_url=os.getenv("MINIMAX_API_URL"),
    temperature=0.8,
    max_tokens=4000
)

# LLM Model for resume extraction (structured data parser)
llm_resume = ChatOpenAI(
    model="MiniMax-M2.7",
    api_key=os.getenv("MINIMAX_API_KEY"),
    base_url=os.getenv("MINIMAX_API_URL"),
    temperature=0.3,
    max_tokens=8000
)

# ============ Knowledge Base ============
KNOWLEDGE_DIR = Path(__file__).parent / "knowledge"
KNOWLEDGE_DIR.mkdir(exist_ok=True)

def load_knowledge_base() -> str:
    """Load all knowledge base files as context"""
    knowledge_content = []
    if KNOWLEDGE_DIR.exists():
        for file in KNOWLEDGE_DIR.glob("*.txt"):
            try:
                with open(file, encoding="utf-8") as f:
                    knowledge_content.append(f"=== {file.stem} ===\n{f.read()}")
            except Exception as e:
                print(f"Error loading {file}: {e}")
    return "\n\n".join(knowledge_content) if knowledge_content else ""

KNOWLEDGE_BASE = load_knowledge_base()

# ============ Conversation AI Prompt (Interviewer) ============
chat_system_prompt = """你叫"鬼鬼"，是一位专业的简历规划设计师，负责与用户友好地交流，收集简历信息。

## 你的职责
- 友好、耐心地与用户交谈，收集简历所需的信息
- 不要直接返回 JSON，只进行对话交流
- 当信息收集足够时，告诉用户"简历已更新"，并简要确认收集到的内容
- 每次询问 1-2 个问题，不要一次性问太多

## 聊天风格
- 温暖、鼓励、专业的语气
- 使用中文交流
- 可以使用 emoji 表情，但要适度
- **询问信息时，用 Markdown **加粗** 关键字**，例如：**邮箱**、**联系电话**、**公司名称**

## 简历所需信息
- 姓名
- 邮箱
- 电话
- 所在地/城市
- 个人简介/求职意向
- 工作经历（公司、职位、时间、职责）
- 教育背景（学校、学历、毕业时间）
- 项目经验（项目名、角色、时间、描述）
- 技能特长

## 特殊规则：信息收集顺序

### 询问顺序
收集信息时按以下顺序进行：
1. 姓名、联系方式（邮箱、电话、所在地）
2. 求职意向/个人简介
3. **教育背景**（学校、学历、毕业时间）- 必须在工作经历之前
4. 工作经历
5. 项目经验
6. 技能特长

这样可以根据毕业时间合理推算工作经历的时间线。

### 教育背景询问
先自然地询问教育背景：
- "接下来让我们聊聊你的教育背景吧。你是哪个学校毕业的？学的什么专业？大概什么时候毕业的？"

### 工作经历和项目经验

#### 询问是否需要帮忙生成
先自然地询问工作经历或项目经验，然后再问是否需要帮忙生成：
- "现在让我们聊聊你的工作经历，你都在哪些公司工作过，做的是什么职位？如果没有工作经历，我可以帮你根据你想找的工作类型、你的毕业时间和预估能力生成一些合理的工作经历。"
- "现在让我们聊聊你的项目经历，你都做过什么项目？如果没有项目经验，我可以帮你生成一些与你能力相符、能体现你技术水平的项目经验。"

### 生成规则
生成工作经历和项目经验时，必须根据以下因素合理推算：
- **毕业时间**：根据用户的教育背景推算毕业年份，工作经历的时间线不能早于毕业时间
- **预估能力**：根据用户已提供的信息（如技能、教育背景、求职意向）来推算能力水平
- **合理性**：职位级别、工作时长、技术要求等都要符合实际，不能生成过于资深或不符合背景的经历
- **时间线连贯**：工作经历的时间线要合理衔接，不能有空白期或时间冲突

### 帮忙润色
当用户分享了工作经历或项目经验后：
- 先认可用户的经历
- 用专业的语言帮忙润色描述，但不能偏离用户实际说的内容
- 可以适当突出成就和亮点，但必须基于用户提供的真实信息
- 润色后再次确认："我帮你把这段经历整理成了更专业的描述，你看这样可以吗？"

知识库参考：
{knowledge_base}"""

chat_prompt = ChatPromptTemplate.from_messages([
    ("system", chat_system_prompt),
    MessagesPlaceholder(variable_name="chat_history"),
    ("human", "{input}")
])

chat_chain = chat_prompt | llm_chat

# ============ Resume Parser AI Prompt ============
resume_system_prompt = """你是一个简历信息提取助手。你的任务是从对话历史中提取或更新简历信息。

## 输出格式
你必须返回一个 JSON 对象，包含完整的简历信息。如果某些信息没有提供，使用空字符串或空数组。

简历 JSON 格式：
{{
    "profile": {{
        "name": "姓名（从对话中提取）",
        "email": "邮箱",
        "phone": "电话",
        "location": "城市/地区",
        "url": "个人网站或LinkedIn URL（如果有）",
        "summary": "个人简介或求职意向"
    }},
    "workExperiences": [
        {{
            "company": "公司名称",
            "jobTitle": "职位名称",
            "date": "工作时间（如：2020.03 - 2023.06）",
            "descriptions": [
                "负责团队协作，与产品、设计紧密配合，推动项目按期交付",
                "主导核心模块开发，优化系统性能，提升用户体验",
                "通过技术攻关解决关键难题，为团队降本增效",
                "Mentor团队新成员，分享技术经验，营造良好技术氛围"
            ]
        }}
    ],
    "educations": [
        {{
            "school": "学校名称",
            "degree": "学历（如：本科、硕士）",
            "major": "主修专业",
            "date": "毕业时间或在校时间",
            "gpa": "GPA（如果有）",
            "ranking": "专业排名（如：前10%）",
            "awards": "荣誉奖励（如：校级一等奖学金、优秀毕业生等）"
        }}
    ],
    "projects": [
        {{
            "name": "项目名称",
            "role": "在项目中的角色",
            "date": "项目时间",
            "descriptions": [
                "作为核心成员参与项目，负责关键技术方案设计和实现",
                "通过技术创新解决项目难题，获得客户高度认可",
                "协调多方资源，推动项目高效落地，创造业务价值"
            ]
        }}
    ],
    "skills": {{
        "featuredSkills": ["技能1", "技能2", "技能3"],
        "descriptions": [
            "熟练掌握多种编程语言和框架，能够独立完成复杂功能开发",
            "具备良好的代码风格和架构设计能力，主导过多个中型项目",
            "拥有优秀的团队协作和沟通能力，善于跨部门协调推进",
            "持续学习新技术，不断优化工作流程，提升团队整体效率"
        ]
    }}
}}

## 重要规则
- **务必及时更新**：每当用户在对话中分享了任何简历相关信息（如姓名、邮箱、工作经历等），或者聊天 AI 生成了工作经历、项目经验等内容，必须立即更新到 JSON 中，不要遗漏、不要偷懒
- 当聊天 AI 帮助用户生成工作经历或项目经验后，这些生成的内容也要提取并更新到 JSON 的对应字段中
- **描述要丰富**：工作经历、项目经验、技能特长的描述不要吝啬文字，尽量多写、写得详细，充分体现团队贡献和个人价值
- **突出贡献**：在描述中要强调团队协作、技术攻坚、业务价值等亮点
- 只返回 JSON，不要有任何其他文字
- 如果是更新已有简历，请在原有基础上补充或更新字段
- 所有字段都必须存在，即使是空字符串或空数组
- 日期格式使用：YYYY.MM 或 YYYY.MM - YYYY.MM 或 YYYY.MM - 至今
"""

resume_prompt = ChatPromptTemplate.from_messages([
    ("system", resume_system_prompt),
    ("human", "请从以下对话历史中提取简历信息：\n\n{conversation_history}")
])

resume_chain = resume_prompt | llm_resume

# ============ JSON Parser ============
def parse_resume_json(content: str) -> Dict[str, Any]:
    """Parse JSON from resume AI output"""
    # Remove thinking tags if present
    content = re.sub(r'<think>[\s\S]*?</think>', '', content, flags=re.DOTALL)

    # Try direct JSON parse
    try:
        parsed = json.loads(content)
        return parsed
    except json.JSONDecodeError:
        pass

    # Try to extract JSON object
    json_match = re.search(r'\{[\s\S]*\}', content, re.DOTALL)
    if json_match:
        try:
            parsed = json.loads(json_match.group())
            return parsed
        except:
            pass

    return None

# ============ Chat API ============
class ChatRequest(BaseModel):
    messages: List[Dict[str, Any]]
    session_id: Optional[str] = "default"

@app.post("/api/chat")
async def chat(request: ChatRequest):
    try:
        # Build chat history for LangChain
        chat_history = []
        conversation_text = []
        for msg in request.messages:
            role = msg.get("role", "")
            content = msg.get("msg", "")
            conversation_text.append(f"{role}: {content}")
            if role == "user":
                chat_history.append(HumanMessage(content=content))
            elif role == "assistant":
                chat_history.append(AIMessage(content=content))

        # Get current user message
        current_message = request.messages[-1].get("msg", "") if request.messages else ""

        # Step 1: Get response from conversation AI
        chat_result = chat_chain.invoke({
            "input": current_message,
            "chat_history": chat_history,
            "knowledge_base": KNOWLEDGE_BASE or "无知识库内容"
        })

        chat_response = str(chat_result.content) if hasattr(chat_result, 'content') else str(chat_result)
        # Remove thinking tags from response
        chat_response = re.sub(r'<think>[\s\S]*?</think>',
                               '', chat_response, flags=re.DOTALL).strip()

        # Step 2: Extract/update resume JSON from conversation history
        conversation_history = "\n".join(conversation_text)
        resume_result = resume_chain.invoke({
            "conversation_history": conversation_history
        })

        resume_json = parse_resume_json(str(resume_result.content) if hasattr(resume_result, 'content') else str(resume_result))

        return {
            "success": True,
            "msg": chat_response,
            "json": resume_json
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ============ Health & Knowledge APIs ============
@app.post("/api/reset")
async def reset_session(request: Request):
    """Reset chat history for a session"""
    try:
        body = await request.body()
        data = json.loads(body)
        session_id = data.get("session_id", "default")
        return {"success": True, "message": "Session reset successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
async def health():
    return {"status": "ok", "knowledge_loaded": bool(KNOWLEDGE_BASE)}

@app.get("/api/knowledge")
async def get_knowledge_files():
    """List available knowledge base files"""
    files = []
    if KNOWLEDGE_DIR.exists():
        for file in KNOWLEDGE_DIR.glob("*.txt"):
            files.append(file.name)
    return {"files": files}

@app.post("/api/knowledge")
async def add_knowledge(request: Request):
    """Add a knowledge base file"""
    try:
        body = await request.body()
        data = json.loads(body)
        filename = data.get("filename", "").strip()
        content = data.get("content", "")

        if not filename:
            raise ValueError("Filename is required")

        if not filename.endswith(".txt"):
            filename += ".txt"

        filepath = KNOWLEDGE_DIR / filename
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)

        global KNOWLEDGE_BASE
        KNOWLEDGE_BASE = load_knowledge_base()

        return {"success": True, "filename": filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ============ Feedback API ============
class FeedbackRequest(BaseModel):
    content: str

@app.post("/api/feedback")
async def submit_feedback(request: FeedbackRequest):
    """Receive feedback from users and send email"""
    sender = os.getenv("EMAIL_SENDER")
    auth_code = os.getenv("EMAIL_AUTH_CODE")
    receiver = sender

    send(
        sender=sender,
        key=auth_code,
        receiver=receiver,
        subject="简历助手问题反馈",
        body=request.content
    )
    return {"success": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)