# GitHub 身份验证解决方案

## 问题分析

推送失败原因：
```
remote: Invalid username or token. Password authentication is not supported for Git operations.
fatal: Authentication failed for 'https://github.com/sheepyang1029/-.git/'
```

**GitHub已停止支持密码身份验证，必须使用以下方式之一：**
1. GitHub个人访问令牌（Personal Access Token）
2. SSH密钥

## 解决方案

### 方案一：使用GitHub个人访问令牌（推荐）

#### 步骤1：创建GitHub Token

1. 登录GitHub账户：https://github.com/login
2. 点击右上角头像 → Settings
3. 在左侧菜单中选择：
   - Developer settings → Personal access tokens → Tokens (classic)
4. 点击 "Generate new token (classic)"
5. 填写Token信息：
   - Note：日记项目推送
   - Expiration：选择过期时间（建议90天或更久）
   - 勾选权限：
     - ✅ repo（完全控制仓库）
6. 点击 "Generate token"
7. **立即复制生成的Token**（只显示一次）

#### 步骤2：使用Token推送

在终端执行以下命令：

```bash
cd /Users/miemie/Documents/Trae/日记

# 方法A：直接在URL中包含Token（推荐）
git remote set-url origin https://YOUR_TOKEN@github.com/sheepyang1029/-.git
git push -u origin master

# 方法B：使用credential-helper
git config credential.helper cache
git push -u origin master
# 提示输入用户名时输入：sheepyang1029
# 提示输入密码时输入：YOUR_TOKEN
```

### 方案二：使用SSH密钥

#### 步骤1：生成SSH密钥

在终端执行：

```bash
# 生成新的SSH密钥
ssh-keygen -t ed25519 -C "sheepyang1029@github.com"

# 按Enter接受默认路径：~/.ssh/id_ed25519
# 按Enter设置空密码（或输入密码）
```

#### 步骤2：添加公钥到GitHub

1. 复制公钥内容：
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

2. 添加到GitHub：
   - GitHub → Settings → SSH and GPG keys → New SSH key
   - 粘贴公钥内容
   - Title：日记项目
   - 点击 "Add SSH key"

#### 步骤3：修改远程URL并推送

```bash
cd /Users/miemie/Documents/Trae/日记

# 修改远程URL为SSH格式
git remote set-url origin git@github.com:sheepyang1029/-.git

# 推送代码
git push -u origin master
```

### 方案三：使用GitHub Desktop

1. 下载GitHub Desktop：https://desktop.github.com/
2. 安装并登录GitHub账户
3. File → Add local repository
4. 选择 `/Users/miemie/Documents/Trae/日记` 文件夹
5. 点击 "Publish repository" 或 "Push origin"

### 方案四：手动上传文件

1. 访问仓库：https://github.com/sheepyang1029/-
2. 点击 "Add file" → "Upload files"
3. 将 `日记.zip` 文件拖放到上传区域
4. 填写提交信息："初始化项目"
5. 点击 "Commit changes"

## 当前Git状态

```
分支：master
提交历史：
  a683602 添加推送指南和更新打包文件
  4e64eda 初始化项目：添加日历、心情记录、健康分析等功能

远程：origin https://github.com/sheepyang1029/-.git
状态：已提交，等待推送
```

## 快速命令参考

### 如果您有GitHub Token：

```bash
cd /Users/miemie/Documents/Trae/日记
git remote set-url origin https://YOUR_TOKEN@github.com/sheepyang1029/-.git
git push -u origin master
```

### 如果您配置了SSH密钥：

```bash
cd /Users/miemie/Documents/Trae/日记
git remote set-url origin git@github.com:sheepyang1029/-.git
git push -u origin master
```

## 推送成功验证

推送成功后，在浏览器访问：
https://github.com/sheepyang1029/-

应该能看到以下文件：
- index.html
- styles.css
- script.js
- PUSH_GUIDE.md
- AUTHENTICATION_FIX.md

## 常见问题

**Q: Token过期了怎么办？**
A: 重新生成新的Token，更新远程URL即可。

**Q: SSH密钥不工作？**
A: 检查公钥是否正确添加到GitHub，检查SSH配置。

**Q: 仓库不存在？**
A: 在GitHub上创建新仓库，或确认仓库URL正确。
