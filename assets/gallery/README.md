# 婚纱照相册

把照片放进这个文件夹，推上去之后就会出现在 `gugugugugu.com/gallery`。

- 支持 `.jpg` `.jpeg` `.png` `.webp` `.avif`
- 按文件名排序，建议用两位数前缀：`01.jpg`、`02.jpg` … `10.jpg`
- 页面上按 3:4 裁切显示，点开看大图时是完整原图

## 先压缩

原图一张 5–8MB，几十张会让长辈用手机流量加载很久。建议长边压到 1600px、质量 75–80，单张 300KB 左右：

```bash
# 需要 brew install imagemagick
magick input.jpg -resize '1600x1600>' -quality 80 output.jpg
```

照片会随构建进 Git 仓库，仓库会变大。
