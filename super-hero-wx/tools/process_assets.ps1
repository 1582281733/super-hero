Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class AssetProc {
  static int Dist(Color a, Color b) {
    return Math.Abs(a.R - b.R) + Math.Abs(a.G - b.G) + Math.Abs(a.B - b.B);
  }

  static Color SampleBg(Bitmap bmp) {
    Color c1 = bmp.GetPixel(2, 2);
    Color c2 = bmp.GetPixel(bmp.Width - 3, 2);
    Color c3 = bmp.GetPixel(2, bmp.Height - 3);
    Color c4 = bmp.GetPixel(bmp.Width - 3, bmp.Height - 3);
    int r = (c1.R + c2.R + c3.R + c4.R) / 4;
    int g = (c1.G + c2.G + c3.G + c4.G) / 4;
    int b = (c1.B + c2.B + c3.B + c4.B) / 4;
    return Color.FromArgb(r, g, b);
  }

  public static Bitmap KeyCrop(string src, int tolerance) {
    using (Bitmap raw = new Bitmap(src)) {
      Bitmap bmp = new Bitmap(raw.Width, raw.Height, PixelFormat.Format32bppArgb);
      using (Graphics g = Graphics.FromImage(bmp)) {
        g.DrawImage(raw, 0, 0, raw.Width, raw.Height);
      }
      Color bg = SampleBg(bmp);
      Rectangle rect = new Rectangle(0, 0, bmp.Width, bmp.Height);
      BitmapData data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
      int bytes = Math.Abs(data.Stride) * bmp.Height;
      byte[] buf = new byte[bytes];
      Marshal.Copy(data.Scan0, buf, 0, bytes);
      int minX = bmp.Width, minY = bmp.Height, maxX = 0, maxY = 0;
      for (int y = 0; y < bmp.Height; y++) {
        int row = y * data.Stride;
        for (int x = 0; x < bmp.Width; x++) {
          int i = row + x * 4;
          Color c = Color.FromArgb(buf[i + 2], buf[i + 1], buf[i]);
          if (Dist(c, bg) <= tolerance) {
            buf[i] = 0; buf[i + 1] = 0; buf[i + 2] = 0; buf[i + 3] = 0;
          } else {
            buf[i + 3] = 255;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      Marshal.Copy(buf, 0, data.Scan0, bytes);
      bmp.UnlockBits(data);
      if (maxX < minX) {
        return bmp;
      }
      int pad = 6;
      minX = Math.Max(0, minX - pad);
      minY = Math.Max(0, minY - pad);
      maxX = Math.Min(bmp.Width - 1, maxX + pad);
      maxY = Math.Min(bmp.Height - 1, maxY + pad);
      Rectangle crop = new Rectangle(minX, minY, maxX - minX + 1, maxY - minY + 1);
      Bitmap cut = bmp.Clone(crop, PixelFormat.Format32bppArgb);
      bmp.Dispose();
      return cut;
    }
  }

  public static void SaveFit(Bitmap src, string dest, int w, int h) {
    using (Bitmap outBmp = new Bitmap(w, h, PixelFormat.Format32bppArgb))
    using (Graphics g = Graphics.FromImage(outBmp)) {
      g.Clear(Color.Transparent);
      g.InterpolationMode = InterpolationMode.HighQualityBicubic;
      g.PixelOffsetMode = PixelOffsetMode.HighQuality;
      float scale = Math.Min((float)w / src.Width, (float)h / src.Height);
      int dw = Math.Max(1, (int)Math.Round(src.Width * scale));
      int dh = Math.Max(1, (int)Math.Round(src.Height * scale));
      int dx = (w - dw) / 2;
      int dy = h - dh;
      g.DrawImage(src, dx, dy, dw, dh);
      Directory.CreateDirectory(Path.GetDirectoryName(dest));
      outBmp.Save(dest, ImageFormat.Png);
    }
  }

  public static void SaveFill(Bitmap src, string dest, int w, int h) {
    using (Bitmap outBmp = new Bitmap(w, h, PixelFormat.Format32bppArgb))
    using (Graphics g = Graphics.FromImage(outBmp)) {
      g.Clear(Color.Transparent);
      g.InterpolationMode = InterpolationMode.HighQualityBicubic;
      g.DrawImage(src, 0, 0, w, h);
      Directory.CreateDirectory(Path.GetDirectoryName(dest));
      outBmp.Save(dest, ImageFormat.Png);
    }
  }

  public static void CopyJpg(string src, string dest) {
    Directory.CreateDirectory(Path.GetDirectoryName(dest));
    File.Copy(src, dest, true);
  }

  public static Bitmap Slice(Bitmap src, int x, int y, int w, int h) {
    return src.Clone(new Rectangle(x, y, w, h), PixelFormat.Format32bppArgb);
  }
}
"@

$srcDir = "C:\Users\15822\.cursor\projects\d-Project-super-hero\assets"
$imgDir = "d:\Project\super-hero\images"
New-Item -ItemType Directory -Force -Path $imgDir | Out-Null

function Export-Sprite($name, $outName, $w, $h, $tol, $fill) {
  $src = Join-Path $srcDir $name
  $dest = Join-Path $imgDir $outName
  $bmp = [AssetProc]::KeyCrop($src, $tol)
  if ($fill) { [AssetProc]::SaveFill($bmp, $dest, $w, $h) }
  else { [AssetProc]::SaveFit($bmp, $dest, $w, $h) }
  $bmp.Dispose()
  Write-Output "saved $outName"
}

@(
  "bg_grass.jpg","bg_cave.jpg","bg_sky.jpg","bg_night.jpg","bg_castle.jpg","title_bg.jpg"
) | ForEach-Object {
  [AssetProc]::CopyJpg((Join-Path $srcDir $_), (Join-Path $imgDir $_))
  Write-Output "copied $_"
}

Export-Sprite "player_small_idle.jpg" "player_small_idle.png" 72 80 48 $false
Export-Sprite "player_small_jump.jpg" "player_small_jump.png" 72 80 48 $false
Export-Sprite "player_dead.jpg" "player_dead.png" 80 80 48 $false
Export-Sprite "player_big_idle.jpg" "player_big_idle.png" 88 104 48 $false
Export-Sprite "player_big_jump.jpg" "player_big_jump.png" 88 104 48 $false
Export-Sprite "enemy_walk.jpg" "enemy.png" 64 56 48 $false
Export-Sprite "enemy_flat.jpg" "enemy_flat.png" 72 36 48 $false
Export-Sprite "star.jpg" "star.png" 40 40 48 $false
Export-Sprite "cloud.jpg" "cloud.png" 160 80 70 $false
Export-Sprite "pipe.jpg" "pipe.png" 72 108 48 $false
Export-Sprite "flag.jpg" "flag.png" 56 140 48 $false
Export-Sprite "btn_left.jpg" "btn_left.png" 108 108 48 $false
Export-Sprite "btn_right.jpg" "btn_right.png" 108 108 48 $false
Export-Sprite "btn_jump.jpg" "btn_jump.png" 120 120 48 $false
Export-Sprite "tile_ground.jpg" "tile_ground.png" 48 48 42 $true
Export-Sprite "tile_brick.jpg" "tile_brick.png" 48 48 42 $true
Export-Sprite "tile_stone.jpg" "tile_stone.png" 48 48 42 $true
Export-Sprite "tile_question.jpg" "tile_question.png" 48 48 42 $true

$walk = [AssetProc]::KeyCrop((Join-Path $srcDir "player_small_walk2.jpg"), 48)
$half = [int]($walk.Width / 2)
$left = [AssetProc]::Slice($walk, 0, 0, $half, $walk.Height)
$right = [AssetProc]::Slice($walk, $half, 0, $walk.Width - $half, $walk.Height)
[AssetProc]::SaveFit($left, (Join-Path $imgDir "player_small_walk1.png"), 72, 80)
[AssetProc]::SaveFit($right, (Join-Path $imgDir "player_small_walk2.png"), 72, 80)
$walk.Dispose(); $left.Dispose(); $right.Dispose()
Write-Output "saved walk frames"
Write-Output "done"
