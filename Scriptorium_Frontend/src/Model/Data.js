// === UTILISATEURS ===
export const users = [
    {
        id: 1,
        username: "zineb",
        email: "zinebsd@gmail.com",
        password: "1234",
        fullName: "Zineb Said",
        bio: "Full Stack Developer | Tech Enthusiast",
        avatar: "/assets/avatars/zineb.png"
    },
    {
        id: 2,
        username: "john_dev",
        email: "john@example.com",
        password: "password123",
        fullName: "John Developer",
        bio: "Frontend Developer | React Expert",
        avatar: "/assets/avatars/john.png"
    },
    {
        id: 3,
        username: "sarah_design",
        email: "sarah@example.com",
        password: "sarah2024",
        fullName: "Sarah Johnson",
        bio: "UI/UX Designer | Creative Mind",
        avatar: "/assets/avatars/sarah.png"
    },
    {
        id: 4,
        username: "alex_code",
        email: "alex@example.com",
        password: "alexdev",
        fullName: "Alex Martinez",
        bio: "Backend Developer | Node.js Lover",
        avatar: "/assets/avatars/alex.png"
    },
    {
        id: 5,
        username: "marie_ui",
        email: "marie@example.com",
        password: "marie123",
        fullName: "Marie Designer",
        bio: "Graphic Designer | Brand Specialist",
        avatar: "/assets/avatars/marie.png"
    }
];

// === POSTS ===
export const posts = [
    {
        id: 1,
        userId: 3,
        author: "Sarah Johnson",
        username: "@sarahdev",
        time: "2h",
        content: "Just deployed my new React app with Next.js 14! The performance improvements are incredible 🚀",
        tags: ["#React", "#NextJS", "#WebDev"],
        likes: 245,
        comments: 32,
        reposts: 18,
        isLiked: true
    },
    {
        id: 2,
        userId: 4,
        author: "Alex Martinez",
        username: "@alexcodes",
        time: "5h",
        content: "CSS Grid + Flexbox = ❤️ Here's a quick tip for responsive layouts that I wish I knew earlier!",
        tags: ["#CSS", "#WebDesign"],
        likes: 189,
        comments: 24,
        reposts: 45,
        isLiked: false
    },
    {
        id: 3,
        userId: 2,
        author: "John Developer",
        username: "@johndev",
        time: "8h",
        content: "Working on a new project with TypeScript. The type safety is a game changer! 💪",
        tags: ["#TypeScript", "#JavaScript", "#WebDev"],
        likes: 312,
        comments: 45,
        reposts: 28,
        isLiked: false
    },
    {
        id: 4,
        userId: 5,
        author: "Marie Designer",
        username: "@marieux",
        time: "1d",
        content: "Just finished a new logo design for a startup. Clean, modern, and memorable! 🎨",
        tags: ["#Design", "#Branding", "#Logo"],
        likes: 156,
        comments: 18,
        reposts: 12,
        isLiked: false
    }
];

// === TENDANCES ===
export const trends = [
    {
        id: 1,
        category: "Technologie",
        tag: "#WebDevelopment",
        posts: "12.5K"
    },
    {
        id: 2,
        category: "Programming",
        tag: "#JavaScript",
        posts: "8.2K"
    },
    {
        id: 3,
        category: "Design",
        tag: "#UIDesign",
        posts: "5.8K"
    },
    {
        id: 4,
        category: "Tech News",
        tag: "#AI",
        posts: "15.3K"
    },
    {
        id: 5,
        category: "Framework",
        tag: "#React",
        posts: "22.1K"
    }
];

// === SUGGESTIONS ===
export const suggestions = [
    {
        id: 2,
        fullName: "John Developer",
        username: "@johndev",
        avatar: "/assets/avatars/john.png",
        isFollowing: false
    },
    {
        id: 5,
        fullName: "Marie Designer",
        username: "@marieux",
        avatar: "/assets/avatars/marie.png",
        isFollowing: false
    },
    {
        id: 6,
        fullName: "Tech News",
        username: "@technews",
        avatar: "/assets/avatars/tech.png",
        isFollowing: false
    }
];
export function findUser(email, password) {
    return users.find(u => u.email === email && u.password === password);
}
export function userExists(email) {
    return users.some(u => u.email === email);
}
