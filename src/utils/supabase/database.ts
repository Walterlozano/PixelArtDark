import { supabase } from './client';
import { PixelData } from '../../components/PixelCanvas';

// ============================================
// TYPES
// ============================================

export interface Design {
  id: string;
  user_id: string;
  name: string;
  pixel_data: PixelData;
  width: number;
  height: number;
  thumbnail: string;
  created_at: string;
  updated_at: string;
}

export interface CommunityPost {
  id: string;
  user_id: string;
  user_email: string;
  title: string;
  description: string;
  pixel_data: PixelData;
  width: number;
  height: number;
  thumbnail: string;
  likes: number;
  views: number;
  created_at: string;
  updated_at: string;
  user_liked?: boolean;
}

export interface Like {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

// ============================================
// DESIGNS
// ============================================

export async function saveDesign(
  name: string,
  pixelData: PixelData,
  width: number,
  height: number,
  thumbnail: string
): Promise<{ success: boolean; design?: Design; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Usuario no autenticado' };
    }

    const { data, error } = await supabase
      .from('designs')
      .insert({
        user_id: user.id,
        name,
        pixel_data: pixelData,
        width,
        height,
        thumbnail
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving design:', error);
      return { success: false, error: error.message };
    }

    return { success: true, design: data };
  } catch (error) {
    console.error('Error in saveDesign:', error);
    return { success: false, error: 'Error al guardar diseño' };
  }
}

export async function getDesigns(): Promise<{ success: boolean; designs?: Design[]; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Usuario no autenticado' };
    }

    const { data, error } = await supabase
      .from('designs')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching designs:', error);
      return { success: false, error: error.message };
    }

    return { success: true, designs: data || [] };
  } catch (error) {
    console.error('Error in getDesigns:', error);
    return { success: false, error: 'Error al obtener diseños' };
  }
}

export async function deleteDesign(designId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Usuario no autenticado' };
    }

    const { error } = await supabase
      .from('designs')
      .delete()
      .eq('id', designId)
      .eq('user_id', user.id); // Security: only delete own designs

    if (error) {
      console.error('Error deleting design:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Error in deleteDesign:', error);
    return { success: false, error: 'Error al eliminar diseño' };
  }
}

// ============================================
// COMMUNITY POSTS
// ============================================

export async function publishPost(
  title: string,
  description: string,
  pixelData: PixelData,
  width: number,
  height: number,
  thumbnail: string
): Promise<{ success: boolean; post?: CommunityPost; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Usuario no autenticado' };
    }

    const { data, error } = await supabase
      .from('community_posts')
      .insert({
        user_id: user.id,
        user_email: user.email || 'Unknown',
        title,
        description,
        pixel_data: pixelData,
        width,
        height,
        thumbnail,
        likes: 0,
        views: 0
      })
      .select()
      .single();

    if (error) {
      console.error('Error publishing post:', error);
      return { success: false, error: error.message };
    }

    return { success: true, post: data };
  } catch (error) {
    console.error('Error in publishPost:', error);
    return { success: false, error: 'Error al publicar' };
  }
}

export async function getCommunityPosts(
  filter: 'recent' | 'popular' | 'trending' = 'recent'
): Promise<{ success: boolean; posts?: CommunityPost[]; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Usuario no autenticado' };
    }

    let query = supabase.from('community_posts').select('*');

    // Apply filters
    switch (filter) {
      case 'popular':
        query = query.order('likes', { ascending: false });
        break;
      case 'trending':
        // Trending: posts from last 7 days sorted by engagement
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        query = query
          .gte('created_at', weekAgo.toISOString())
          .order('likes', { ascending: false });
        break;
      case 'recent':
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching community posts:', error);
      return { success: false, error: error.message };
    }

    // Get user's likes
    const { data: likesData } = await supabase
      .from('likes')
      .select('post_id')
      .eq('user_id', user.id);

    const userLikes = new Set(likesData?.map(l => l.post_id) || []);

    // Add user_liked flag
    const posts = data?.map(post => ({
      ...post,
      user_liked: userLikes.has(post.id)
    })) || [];

    return { success: true, posts };
  } catch (error) {
    console.error('Error in getCommunityPosts:', error);
    return { success: false, error: 'Error al obtener publicaciones' };
  }
}

export async function toggleLike(postId: string): Promise<{ 
  success: boolean; 
  liked?: boolean; 
  likes?: number; 
  error?: string 
}> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Usuario no autenticado' };
    }

    // Check if already liked
    const { data: existingLike } = await supabase
      .from('likes')
      .select('*')
      .eq('user_id', user.id)
      .eq('post_id', postId)
      .single();

    if (existingLike) {
      // Unlike
      const { error: deleteError } = await supabase
        .from('likes')
        .delete()
        .eq('user_id', user.id)
        .eq('post_id', postId);

      if (deleteError) {
        console.error('Error unliking post:', deleteError);
        return { success: false, error: deleteError.message };
      }

      // Decrement likes count
      const { data: post } = await supabase
        .from('community_posts')
        .select('likes')
        .eq('id', postId)
        .single();

      const newLikes = Math.max(0, (post?.likes || 0) - 1);

      await supabase
        .from('community_posts')
        .update({ likes: newLikes })
        .eq('id', postId);

      return { success: true, liked: false, likes: newLikes };
    } else {
      // Like
      const { error: insertError } = await supabase
        .from('likes')
        .insert({
          user_id: user.id,
          post_id: postId
        });

      if (insertError) {
        console.error('Error liking post:', insertError);
        return { success: false, error: insertError.message };
      }

      // Increment likes count
      const { data: post } = await supabase
        .from('community_posts')
        .select('likes')
        .eq('id', postId)
        .single();

      const newLikes = (post?.likes || 0) + 1;

      await supabase
        .from('community_posts')
        .update({ likes: newLikes })
        .eq('id', postId);

      return { success: true, liked: true, likes: newLikes };
    }
  } catch (error) {
    console.error('Error in toggleLike:', error);
    return { success: false, error: 'Error al procesar like' };
  }
}

export async function incrementViews(postId: string): Promise<{ 
  success: boolean; 
  views?: number; 
  error?: string 
}> {
  try {
    const { data: post } = await supabase
      .from('community_posts')
      .select('views')
      .eq('id', postId)
      .single();

    const newViews = (post?.views || 0) + 1;

    const { error } = await supabase
      .from('community_posts')
      .update({ views: newViews })
      .eq('id', postId);

    if (error) {
      console.error('Error incrementing views:', error);
      return { success: false, error: error.message };
    }

    return { success: true, views: newViews };
  } catch (error) {
    console.error('Error in incrementViews:', error);
    return { success: false, error: 'Error al actualizar vistas' };
  }
}

// ============================================
// AUTH HELPERS
// ============================================

export async function signUp(
  email: string,
  password: string,
  name: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name || email.split('@')[0]
        }
      }
    });

    if (error) {
      console.error('Error signing up:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Error in signUp:', error);
    return { success: false, error: 'Error al registrar usuario' };
  }
}
