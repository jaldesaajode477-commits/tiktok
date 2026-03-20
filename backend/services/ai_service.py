"""
AI Service for generating personalized messages
"""
import random
from typing import List, Optional
from schemas import AIGenerateRequest, AIGenerateResponse

# Message templates by type and tone
MESSAGE_TEMPLATES = {
    "outreach": {
        "professional": [
            "Hi {name}! I came across your profile and I think you'd be interested in {product}. Would you like to learn more?",
            "Hello {name}, I noticed your content and I believe {product} could benefit your journey. Let me know if you're open to a chat!",
            "Hey {name}! I wanted to reach out about {product} - it offers {benefit}. Would you be interested in learning more?",
        ],
        "casual": [
            "Hey {name}! 👋 Just saw your content and thought {product} might be cool for you! Check it out?",
            "Hi {name}! Been loving your posts! 🎉 I think you'd really dig {product}. Want me to tell you more?",
            "Heyyy {name}! ✨ Your profile caught my eye and I had to share {product} with you - it's exactly your vibe!",
        ],
        "friendly": [
            "Hi {name}! 💜 I hope you're having an amazing day! I wanted to share something special with you - {product}! It would be perfect for you because {benefit}. Would you like to know more?",
            "Hey {name}! 🌟 Your content is so inspiring! I think {product} could help you take things to the next level. {benefit} - sounds amazing, right?",
            "Hi {name}! ✨ I've been following your journey and I think {product} would be a great fit! {benefit}. Let's chat if you're interested!",
        ],
    },
    "followup": {
        "professional": [
            "Hi {name}, just following up on my previous message about {product}. Let me know if you have any questions!",
            "Hello {name}, wanted to check if you had a chance to look at {product}. I'm here if you need any info!",
            "Hey {name}, just circling back! Still happy to tell you more about {product} if you're interested.",
        ],
        "casual": [
            "Hey {name}! 👋 Just checking in - did you see my message about {product}?",
            "Hi {name}! Just wanted to follow up on {product}. Let me know if you're curious!",
            "Heyyy {name}! 🙌 Still thinking about {product}? Happy to answer any questions!",
        ],
        "friendly": [
            "Hi {name}! 💜 Just following up on my earlier message about {product}. I totally understand if you're busy - just let me know if you want to chat!",
            "Hey {name}! 🌟 Hope you're doing awesome! Just wanted to bump my message about {product}. {benefit} - still sounds cool, right?",
            "Hi {name}! ✨ Just circling back! No pressure at all, but I'd love to tell you more about {product} if you're interested!",
        ],
    },
    "promotional": {
        "professional": [
            "Hi {name}! 🎉 We're excited to announce {product} - {benefit}. Limited time offer!",
            "Hello {name}! 🌟 Special opportunity for you: {product}. {benefit}. Don't miss out!",
            "Hey {name}! 📢 New release: {product}. {benefit}. Check it out now!",
        ],
        "casual": [
            "Hey {name}! 🎉 OMG you NEED to see {product}! {benefit} - it's so good!",
            "Hi {name}! ✨ GUESS WHAT?! {product} is HERE and it's amazing! {benefit}",
            "Heyyy {name}! 🎊 Something exciting just dropped - {product}! {benefit} Check it!",
        ],
        "friendly": [
            "Hi {name}! 💜 I've got EXCITING news! 🎉 {product} is finally here and I think you'll absolutely love it! {benefit}!",
            "Hey {name}! 🌟 I had to share this with you ASAP! {product} - {benefit}! This is going to be your new favorite thing!",
            "Hi {name}! ✨ Okay okay okay, listen! 🎊 {product} is SO good! {benefit} You HAVE to try it!",
        ],
    },
    "nurture": {
        "professional": [
            "Hi {name}! Thanks for your interest in {product}. Here's some more info: {benefit}. Let me know if you have questions!",
            "Hello {name}! glad you're curious about {product}. {benefit}. Feel free to reach out!",
            "Hey {name}! Thanks for checking out {product}. {benefit}. I'm here to help!",
        ],
        "casual": [
            "Hey {name}! 🙌 Thanks for being interested in {product}! {benefit} - pretty cool, right?",
            "Hi {name}! ✨ So glad you asked about {product}! {benefit}. Let me know if you want to know more!",
            "Heyyy {name}! 🎉 Thanks for the interest in {product}! {benefit}. Awesome choice!",
        ],
        "friendly": [
            "Hi {name}! 💜 YAY! I'm so happy you're interested in {product}! {benefit}! 🎉 Let me tell you all about it!",
            "Hey {name}! 🌟 Your curiosity makes me SO happy! {product} is going to be perfect for you! {benefit}!",
            "Hi {name}! ✨ Thank you thank you thank you for your interest in {product}! {benefit}! You're going to love it!",
        ],
    },
}

# Emoji sets for different vibes
EMOJI_SETS = {
    "professional": ["📌", "📊", "💼", "🎯", "⭐"],
    "casual": ["🔥", "💯", "👀", "🙌", "✨"],
    "friendly": ["💜", "🌟", "✨", "💫", "🎉"],
}


def generate_message(
    template_type: str,
    tone: str,
    name: Optional[str] = None,
    product: Optional[str] = None,
    benefit: Optional[str] = None,
    custom_field: Optional[str] = None,
    platform: str = "instagram",
) -> str:
    """Generate a single personalized message"""
    
    # Set defaults
    if not name:
        name = "there"
    if not product:
        product = "our amazing product"
    if not benefit:
        benefit = "it can help you achieve your goals"
    
    # Get templates for the type and tone
    templates = MESSAGE_TEMPLATES.get(
        template_type, MESSAGE_TEMPLATES["outreach"]
    ).get(tone, MESSAGE_TEMPLATES["outreach"]["professional"])
    
    # Select a random template
    template = random.choice(templates)
    
    # Apply platform-specific adjustments
    if platform == "tiktok":
        # Add TikTok-specific emojis
        emojis = ["🎵", "🎬", "🔥", "💃", "🎤"]
        if random.random() > 0.5:
            template += f" {random.choice(emojis)}"
    
    # Replace template variables
    message = template.format(
        name=name,
        product=product,
        benefit=benefit,
        custom=custom_field or "",
    )
    
    return message


def generate_multiple_messages(
    request: AIGenerateRequest,
) -> AIGenerateResponse:
    """Generate multiple message variations"""
    
    messages = []
    suggestions = []
    
    # Generate 3 variations
    for _ in range(3):
        msg = generate_message(
            template_type=request.template_type,
            tone=request.tone,
            name=request.name,
            product=request.product,
            benefit=request.benefit,
            custom_field=request.custom_field,
            platform=request.platform,
        )
        messages.append(msg)
    
    # Generate suggestions for A/B testing
    for tone in ["professional", "casual", "friendly"]:
        if tone != request.tone:
            msg = generate_message(
                template_type=request.template_type,
                tone=tone,
                name=request.name,
                product=request.product,
                benefit=request.benefit,
                custom_field=request.custom_field,
                platform=request.platform,
            )
            suggestions.append(msg)
    
    return AIGenerateResponse(messages=messages, suggestions=suggestions)


def get_template_suggestions(category: str, tone: str) -> List[str]:
    """Get template suggestions for a category"""
    templates = MESSAGE_TEMPLATES.get(category, MESSAGE_TEMPLATES["outreach"])
    tone_templates = templates.get(tone, templates["professional"])
    return tone_templates
