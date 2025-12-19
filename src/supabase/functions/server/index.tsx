import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-96e4fb31/health", (c) => {
  return c.json({ 
    status: "ok", 
    message: "DreamPixels server is running",
    timestamp: new Date().toISOString() 
  });
});

// Create admin user endpoint
app.post("/make-server-96e4fb31/create-admin", async (c) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // Check if admin already exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const adminExists = existingUsers?.users?.some(
      (user: any) => user.email === 'pixeldataadmin@dreampixels.app'
    );

    if (adminExists) {
      return c.json({ 
        success: true, 
        message: "Admin user already exists",
        email: "pixeldataadmin@dreampixels.app"
      });
    }

    // Create admin user
    const { data, error } = await supabase.auth.admin.createUser({
      email: 'pixeldataadmin@dreampixels.app',
      password: 'DataAdmin0smosis',
      email_confirm: true,
      user_metadata: { 
        name: 'PixelDataAdmin',
        role: 'admin'
      }
    });

    if (error) {
      console.error('Error creating admin user:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    return c.json({ 
      success: true, 
      message: "Admin user created successfully",
      email: "pixeldataadmin@dreampixels.app",
      userId: data.user?.id
    });
  } catch (error: any) {
    console.error('Server error creating admin:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Get admin stats
app.get("/make-server-96e4fb31/admin/stats", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // Verify user is admin
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user || user.user_metadata?.role !== 'admin') {
      return c.json({ error: 'Unauthorized - Admin access required' }, 403);
    }

    // Get all stats
    const { data: designs, error: designsError } = await supabase
      .from('designs')
      .select('*');

    const { data: posts, error: postsError } = await supabase
      .from('community_posts')
      .select('*');

    const { data: likes, error: likesError } = await supabase
      .from('likes')
      .select('*');

    // Get all users
    const { data: allUsers } = await supabase.auth.admin.listUsers();

    return c.json({
      success: true,
      stats: {
        totalUsers: allUsers?.users?.length || 0,
        totalDesigns: designs?.length || 0,
        totalPosts: posts?.length || 0,
        totalLikes: likes?.length || 0
      },
      users: allUsers?.users || [],
      designs: designs || [],
      posts: posts || [],
      likes: likes || []
    });
  } catch (error: any) {
    console.error('Error getting admin stats:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// NOTE: Design storage and community features now use Supabase database directly
// This server is available for future features that require server-side processing

Deno.serve(app.fetch);