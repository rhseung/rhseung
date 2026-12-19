UPDATE posts SET body = '
## 개요

2026년 버전 개발자 Macbook 종합 세팅입니다. 대부분의 설정은 [dotfiles](https://github.com/rhseung/dotfiles) 저장소에 들어 있으나, 세부적인 내용을 정리하기 위해 작성했습니다.

해당 저장소 README에 나와 있듯이, 몇 가지 선행 조건을 만족한 뒤 다음 스크립트를 실행하면 대부분의 설정이 적용됩니다.

```zsh
brew install chezmoi

chezmoi init --apply https://github.com/rhseung/dotfiles.git
brew bundle --file ~/.local/share/chezmoi/Brewfile
```

앱과 CLI 도구 목록은 [Brewfile](https://github.com/rhseung/dotfiles/blob/main/Brewfile), 셸 설정은 [dot_zshrc](https://github.com/rhseung/dotfiles/blob/main/dot_zshrc)에 있습니다. 아래에서도 각 항목마다 해당 파일을 걸어 뒀습니다.

자동화되지 않은 항목은 다음과 같습니다.

- **[Mise](#mise), [uv](#uv), [Bun](#bun)은 각자의 설치 스크립트로 설치합니다.** Homebrew로 설치하면 `mise self-update`, `uv self update`, `bun upgrade`가 동작하지 않아 Brewfile에 넣지 않았습니다.
- **직접 내려받는 항목**: [Raycast](#raycast-v2), 교내 배포처의 오피스류, 유료 폰트 [MonoLisa](#monolisa), [Setapp](#setapp) 안에서 받는 앱, 한국 서버 [League of Legends](#게임).
- **GUI로만 되는 macOS 설정**

## 시스템 설정

### 컴퓨터 이름

터미널 프롬프트에서 `@` 뒤에 붙는 그 이름입니다. 시스템 설정 > 일반 > 정보에서 바꿔도 프롬프트는 그대로인 경우가 많은데, macOS가 이름을 세 가지로 나누어 관리하기 때문입니다.

| 이름            | 용도                                                 |
| --------------- | ---------------------------------------------------- |
| `ComputerName`  | Finder 공유 목록, 시스템 설정에 보이는 이름          |
| `LocalHostName` | Bonjour 이름. 같은 네트워크에서 `.local`로 접근할 때 |
| `HostName`      | 셸 프롬프트의 `@` 뒤                                 |

`ComputerName`과 `LocalHostName`은 GUI에도 있지만 서로 다른 화면에 나뉘어 있고, `HostName`은 GUI 자체가 없습니다. 그래서 셋을 한 번에 같은 값으로 맞추려면 `scutil`로 설정합니다.

`LocalHostName`은 공백도 한글도 받지 않으므로 영문 소문자와 하이픈으로 짓고, 나머지 둘도 같은 값으로 통일합니다.

```zsh
sudo scutil --set ComputerName "rhseung-macbook"
sudo scutil --set LocalHostName "rhseung-macbook"
sudo scutil --set HostName "rhseung-macbook"

# check
scutil --get ComputerName
scutil --get LocalHostName
scutil --get HostName
```

### 한/영 키 변경

오른쪽 :keys[cmd] (HID 0x7000000E7)를 :keys[F18] (0x70000006D)로 보냅니다. `hidutil`로 바로 리매핑하면 재부팅할 때 풀리므로, [LaunchAgent](https://github.com/rhseung/dotfiles/blob/main/private_Library/LaunchAgents/local.hidutil.rcmd-to-f18.plist)에 `RunAtLoad`로 등록해 로그인할 때마다 다시 적용합니다.

매핑부터 적용해야 합니다. 노트북 키보드에는 :keys[F18]이 물리 키로 없어서, 오른쪽 :keys[cmd]가 그 신호를 실제로 보내고 있어야 다음 단계의 단축키 녹화기가 F18을 인식합니다.

```zsh
# check
hidutil property --get UserKeyMapping
```

**시스템 설정 > 키보드 > 키보드 단축키 > 입력 소스**에서 "이전 입력 소스 선택"을 켜고 단축키를 Right :keys[cmd]로 바꿉니다.

## 개발 환경 준비

### macOS 업데이트와 칩 확인

먼저 macOS를 최신 상태로 업데이트합니다.

```zsh
softwareupdate --list
```

또한 현재 macOS 버전은 다음과 같이 확인할 수 있습니다.

```zsh
sw_vers
```

Mac의 칩 종류는 아래 명령어로 확인합니다.

```zsh
uname -m
```

결과가 `arm64`라면 Apple Silicon 계열이며, `x86_64`이면 Intel Mac입니다.

### 개발 폴더

저장소는 홈 아래 `~/Developer`에 clone해서 씁니다. macOS는 몇몇 홈 폴더 이름을 예약어로 다루어 전용 아이콘을 자동으로 붙이는데, `Developer`도 그중 하나입니다.

```zsh
mkdir -p ~/Developer
```

### [Xcode Command Line Tools](https://developer.apple.com/documentation/xcode/installing-the-command-line-tools)

clang 컴파일러와 SDK 헤더가 필요하고 Homebrew 설치에도 요구되므로, Xcode Command Line Tools를 먼저 설치하는 것이 좋습니다.

```zsh
xcode-select --install

# check
xcode-select -p
clang --version
```

### [Homebrew](https://brew.sh/)

가장 유명한 macOS 패키지 매니저입니다.

```zsh
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

설치가 끝나면 터미널에 Next steps 항목이 나옵니다. 거기에 적힌 줄을 `~/.zshrc` 같은 셸 설정 파일에 추가하면 됩니다.

### [mas](https://github.com/mas-cli/mas)

Mac App Store용 CLI입니다. App Store 앱을 GUI 대신 CLI로 설치할 수 있어, [Homebrew](#homebrew)에 없는 앱은 `mas`로 설치합니다.

```zsh
mas search klack
mas install 6446206067
```

## 필수 앱

1Password를 먼저 설치합니다. 뒤에 나오는 앱 대부분이 로그인을 요구하기 때문입니다.

### [1Password](https://1password.com/)

비밀번호와 패스키, 2단계 인증 코드를 한 금고에 모아 기기 사이에서 동기화하는 관리 앱입니다. SSH 키와 API 토큰까지 같은 금고에 넣어 Touch ID로 꺼내 쓸 수 있습니다.

[1Password CLI](https://developer.1password.com/docs/cli/)까지 같이 설치하면 [셸 플러그인](https://developer.1password.com/docs/cli/shell-plugins/)을 쓸 수 있습니다. `gh`나 `aws`처럼 토큰이 필요한 CLI를 Touch ID로 대신 인증하고, [git 커밋 서명](https://developer.1password.com/docs/ssh/git-commit-signing/)은 SSH 에이전트가 금고의 키로 처리합니다.

#### 커밋 서명

금고에서 **New Item > SSH Key**로 키를 만듭니다. `ssh-keygen`으로 만들어 넣어도 되지만, 금고에서 만들면 개인 키가 금고 밖으로 유출될 일이 없기에 이 방법을 추천합니다.

앱 설정의 **Developer** 탭에는 SSH 에이전트를 켜고 git 커밋 서명까지 맡기는 버튼이 있습니다. 이 버튼을 눌러 두면 `~/.ssh/config`와 `~/.gitconfig`를 자동으로 작성하므로, 남은 작업은 GitHub에 공개키를 **Signing Key** 타입으로 등록하는 것뿐입니다.

:::figure{caption="일반 > 자동 완성 및 암호"}

![일반 > 자동 완성 및 암호](/media/posts/mac-settings/1.png)

:::

위처럼 macOS 설정에서 네이티브 자동 완성 프로그램을 변경하는 것이 좋습니다.

### [AdGuard](https://adguard.com/ko/welcome.html)

로컬 프록시로 트래픽을 통과시켜, 브라우저 밖의 앱에 뜨는 광고까지 걸러내는 차단기입니다.

AdGuard는 다양한 옵션을 지원하는데, 한국 웹사이트에서도 잘 작동하게 하려면 커스텀 필터와 유저스크립트를 추가해야 합니다.

- [filterslists-KO](https://github.com/FilteringDev/filterslists-KO): AdGuard와 애드블록 커뮤니티에서 관리하는 한국어 광고 차단 필터 리스트
- [tinyShield](https://github.com/FilteringDev/tinyShield): Ad-Shield 방식의 Adblock Blocker를 막는 유저스크립트
- [NamuLink](https://github.com/FilteringDev/NamuLink): 나무위키의 처리하기 복잡한 파워링크를 차단하는 유저스크립트
- [crackle](https://github.com/FilteringDev/crackle): 네이버 치지직 웹 사이트의 광고 제거 및 안티 애드블록 우회를 위한 유저스크립트

### [Google Chrome](https://www.google.com/intl/ko_kr/chrome/)

점유율이 가장 높은 브라우저입니다. 여러 플랫폼을 지원하고 구글 계정 연동이 강력해서 씁니다. 또한 프론트엔드 개발자는 대다수가 쓰는 환경에서 테스트해야 하기 때문에 쓸 수밖에 없습니다.

#### 확장 프로그램

- [1Password](https://chromewebstore.google.com/detail/1password-%E2%80%93-password-mana/aeblfdkhhhdcdjpifhhbdiojplfjncoa): [위의 1Password](#1password) 데스크탑 앱과 연동하여 사용하기 좋습니다.
- [AdGuard 브라우저 어시스턴트](https://chromewebstore.google.com/detail/adguard-browser-assistant/fbohpolgemkbfphodcfgnpjcmedcjhpn): [위의 AdGuard](#adguard) 데스크탑 앱과 연동하여 사용하기 좋습니다.
- [Dark Reader](https://chromewebstore.google.com/detail/dark-reader/eimadpbcbfnmbkopoojfekhnkhdbieeh): 다크 모드를 지원하지 않는 웹사이트도 다크 모드로 바꿔 주는 확장 프로그램
- [Refined GitHub](https://chromewebstore.google.com/detail/refined-github/hlepfoohegkhhmjieoechaddaejaokhf): GitHub에 다양한 Tweaks 기능을 추가하는 확장 프로그램
- [CSMS+](https://chromewebstore.google.com/detail/csms+/oekalaanipfieieiibilhfjcoebfaabc): GIST LMS에 기능을 추가하는 확장 프로그램

### [Dia](https://www.diabrowser.com/)

Arc를 만든 The Browser Company의 AI 브라우저입니다. Chromium 기반이라 [Chrome](#google-chrome)의 확장 프로그램을 그대로 쓰면서, 사이드바의 AI가 열어 둔 탭 내용을 읽고 답합니다. Apple Silicon 전용입니다.

### [Raycast V2](https://www.raycast.com/new)

Spotlight를 대체하는 런처로, 클립보드 히스토리와 창 관리, 확장 플러그인까지 하나로 묶은 앱입니다.

https://www.raycast.com/new에서 직접 내려받을 수 있습니다. V2에서는 macOS 27에 맞춘 Liquid Glass 디자인과 여러 개선 사항이 들어갔습니다.

:::figure{caption="Keyboard > Auto-switch Input Source"}

![Keyboard > Auto-switch Input Source](/media/posts/mac-settings/2.png)

:::

위 설정을 `ABC`로 두면 직전 입력 언어와 상관없이 영어로 바뀌므로, 단축키와 플러그인을 그대로 쓸 수 있습니다.

## 유틸리티 앱

- [Alcove](https://tryalcove.com/): 아이폰의 다이나믹 아일랜드를 맥 노치로 옮겨온 앱. 재생 중인 음악, 에어드랍, 충전, 캘린더를 노치에 띄웁니다
- [Klack](https://tryklack.com/): 키를 누를 때 기계식 키보드 소리를 냅니다
- [Vorssaint](https://vorssaint.com/): 메뉴 바에서 쓰는 무료 오픈소스 시스템 툴킷. 화면을 닫아도 절전 모드로 들어가지 않게 하는 Keep-awake, CPU/GPU 온도와 배터리, 메모리 모니터링, 다크 모드 토글까지 필요한 모듈만 골라 켭니다
- [Gitify](https://www.gitify.io/): 메뉴 바에서 GitHub, GitLab, Gitea, Bitbucket 알림을 받는 무료 오픈소스 앱. 여러 플랫폼의 여러 계정을 묶어서 보고 필요한 알림만 걸러냅니다

## [Setapp](https://setapp.com/)

월 구독으로 유료 맥 앱을 쓸 수 있는 서비스입니다. 몇 개만 써도 개별 구매보다 저렴한 편입니다. 아래 앱은 전부 Setapp 안에서 받습니다.

- [AlDente Pro](https://apphousekitchen.com/): 맥북 배터리 충전 상한, 방전, 발열 보호, 보정까지 배터리 수명 종합 앱
- [CleanShot X](https://cleanshot.com/): macOS 기본 스크린샷을 통째로 대체하는 종합 앱. 캡처, 스크롤 캡처, 주석, GIF, 화면 녹화까지 50가지가 넘는 기능이 있습니다
- [CleanMyMac](https://macpaw.com/cleanmymac): 맥 유지보수 종합 도구. 청소만이 아니라 중복 파일, 악성코드 검사, 앱 삭제와 업데이트, 성능 점검까지 합니다
- [TablePlus](https://tableplus.com/): 데이터베이스 GUI
- [Dato](https://sindresorhus.com/dato): 메뉴 막대 시계와 캘린더
- [Paste](https://pasteapp.io/): 클립보드 히스토리. iCloud 동기화로 iPhone, iPad에서도 씁니다
- [Supercharge](https://sindresorhus.com/supercharge): macOS Tweaks 앱

## 개발 앱

- [OrbStack](https://orbstack.dev/): macOS에서 Docker 컨테이너와 리눅스 VM을 돌리는 앱. 무거운 Docker Desktop을 대신하면서 훨씬 가볍고 빠릅니다
- [Figma](https://www.figma.com/): UI/UX 디자인 도구
- [Linear](https://linear.app/): 이슈 트래커. 회사에서 씁니다
- [Notion](https://www.notion.com/): 개인 기록부터 학교 과제, 업무 협업까지 문서, 위키, 데이터베이스를 다용도로 쓰는 앱

### [Visual Studio Code](https://code.visualstudio.com/)

주력 코드 에디터입니다.

`code` 명령이 안 잡히면 Command Palette에서 `Shell Command: Install ''code'' command in PATH`를 한 번 실행합니다.

#### 확장 프로그램 및 설정

Settings Sync 기능 덕에 다시 설치해도 그대로 유지되지만, 기록을 위해 VS Code 설정을 정리합니다. 확장 목록은 [vscode-extensions.txt](https://github.com/rhseung/dotfiles/blob/main/vscode-extensions.txt), 설정은 [settings.json](https://github.com/rhseung/dotfiles/blob/main/private_Library/private_Application%20Support/private_Code/User/settings.json.tmpl)입니다.

언어 지원 및 Intellisense:

- [Python](https://marketplace.visualstudio.com/items?itemName=ms-python.python): Python 지원. 인터프리터는 Mise로 설치한 것을 골라야 합니다.
- [Pyrefly](https://marketplace.visualstudio.com/items?itemName=meta.pyrefly): [아래 Pyrefly](#pyrefly)를 language server로 붙입니다.
- [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer): Rust 언어 지원
- [Flutter](https://marketplace.visualstudio.com/items?itemName=dart-code.flutter): Flutter 지원. Dart 확장도 같이 설치됩니다.
- [Astro](https://marketplace.visualstudio.com/items?itemName=astro-build.astro-vscode): `.astro` 문법과 language server를 지원합니다.
- [MDX](https://marketplace.visualstudio.com/items?itemName=unifiedjs.vscode-mdx): MDX 지원
- [Even Better TOML](https://marketplace.visualstudio.com/items?itemName=tamasfe.even-better-toml): toml 지원
- [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss): tailwindcss 클래스 자동완성
- [npm Intellisense](https://marketplace.visualstudio.com/items?itemName=christian-kohler.npm-intellisense): import 경로 자동완성
- [Vitest](https://marketplace.visualstudio.com/items?itemName=vitest.explorer): Vitest 지원
- [Jupyter](https://marketplace.visualstudio.com/items?itemName=ms-toolsai.jupyter): Jupyter Notebook 지원
- [vscode-pdf](https://marketplace.visualstudio.com/items?itemName=tomoki1207.pdf): PDF 지원

Lint & Format:

- [Ruff](https://marketplace.visualstudio.com/items?itemName=charliermarsh.ruff): [아래 Ruff](#ruff)로 저장할 때 lint와 format을 실행합니다.
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint): ESLint 지원
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode): Prettier 지원

Tweaks:

- [Claude Code](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code): [아래 Claude](#claude)를 TUI가 아니라 GUI로 사이드 바에서 사용할 수 있습니다.
- [mise VS Code](https://marketplace.visualstudio.com/items?itemName=hverlin.mise-vscode): [아래 Mise](#mise) 관리 탭이 생깁니다.
- [Loccy](https://marketplace.visualstudio.com/items?itemName=loccy.loccy): i18next 키 관리와 프리뷰, 번역 기능을 제공하는 확장 프로그램
- [Error Lens](https://marketplace.visualstudio.com/items?itemName=usernamehw.errorlens): 에러 메시지를 해당 줄에 바로 띄우는 확장 프로그램
- [GitLens](https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens): 줄마다 누가 언제 고쳤는지 보여주는 확장 프로그램
- [Better Todo Tree](https://marketplace.visualstudio.com/items?itemName=fanaticpythoner.better-todo-tree): `TODO`, `FIXME` 같은 태그 주석을 모아 보여주고 강조 표시까지 하는 확장 프로그램
- [Color Highlight](https://marketplace.visualstudio.com/items?itemName=naumovs.color-highlight): hex, rgb 등의 색 포맷에 프리뷰로 색을 보여줍니다.
- [Flow Icons](https://marketplace.visualstudio.com/items?itemName=thang-nm.flow-icons): 예쁜 파일 아이콘 테마

## 커뮤니케이션 앱

- [Slack](https://slack.com/): 업무 연락용
- [Discord](https://discord.com/): 회사에서도 쓰고, 여러 커뮤니티로도 씁니다
- [Zoom](https://zoom.us/): 화상 회의
- [카카오톡](https://www.kakaocorp.com/page/service/service/KakaoTalk): Homebrew에 cask가 없어서 App Store에서 받습니다

AI 에이전트가 카카오톡 메시지를 읽고 보내게 하려면 [kakaocli](https://github.com/silver-flight-group/kakaocli#%EA%B0%9C%EC%9A%94)를 씁니다. 공식 API로는 대화 기록을 읽을 수 없어서, 로컬 데이터베이스를 직접 읽고 접근성 API로 UI를 조작하는 방식입니다.

## 문서 앱

- [Microsoft Office](https://www.microsoft.com/ko-kr/microsoft-365): 다양한 포맷의 문서를 주고받으려면 Word, PowerPoint, Excel은 필수적입니다. 유료라 학교 계정 라이선스가 붙어 있는 교내 소프트웨어 배포처에서 받습니다
- [한컴오피스](https://www.hancom.com/): 학교와 공공기관 문서가 `.hwp`, `.hwpx`로 오기 때문에 이것도 필요합니다. 마찬가지로 교내 배포처에서 받습니다
- [HOP](https://golbin.github.io/hop/): 라이선스가 없어 급할 때 쓸 대안. HWP 엔진 [rhwp](https://github.com/edwardkim/rhwp)가 공개되면서 나온 오픈소스 앱이라 `.hwp`, `.hwpx`를 그냥 열고 고칠 수 있습니다. 다만 공식 앱에 비해 완성도가 떨어지고 버그도 많습니다

## 노트 앱

- [Notability](https://notability.com/): 수업 필기용. 강의 자료 PDF를 그대로 열어 그 위에 필기하기 때문에 대학교에서는 사실상 필수입니다. 같은 계정이면 iPad, iPhone과 노트가 동기화되어, 아이패드로 쓴 필기를 맥에서 바로 이어 봅니다
- [Obsidian](https://obsidian.md/): 개인 지식 관리와 메모용 앱. iCloud로 무료로 동기화합니다

## 그 외 앱

- [Apple Mail](https://www.icloud.com/mail/), [Apple Calendar](https://www.icloud.com/calendar/): 이미 설치되어 있으므로 **시스템 설정 > 인터넷 계정**에서 계정을 추가하면 자동으로 연동됩니다
- [Spotify](https://www.spotify.com/): 음악 스트리밍
- [Logitech G HUB](https://www.logitechg.com/ko-kr/innovation/g-hub.html): 현재 사용중인 마우스인 [G PRO X SUPERLIGHT 2](https://www.logitechg.com/ko-kr/shop/p/pro-x2-superlight-wireless-mouse) 같은 G 시리즈 기기의 DPI, 폴링레이트, 버튼 매핑을 설정하는 소프트웨어

## 게임

- [Steam](https://store.steampowered.com/): 게임 스토어 겸 런처
- [Minecraft](https://www.minecraft.net/): 마인크래프트 공식 런처
- [Modrinth](https://modrinth.com/): 모드 플랫폼이자 런처
- [CurseForge](https://www.curseforge.com/): 같은 역할의 다른 플랫폼. Modrinth에 없는 모드가 여기에만 있는 경우가 있어 둘 다 설치합니다
- [League of Legends](https://www.leagueoflegends.com/): cask가 북미 서버용 설치 프로그램이라, 한국 서버에서 플레이하려면 [공식 사이트](https://www.leagueoflegends.com/ko-kr/)에서 받습니다

## 터미널

### [Ghostty](https://ghostty.org/)

GPU 가속을 쓰는 네이티브 터미널 에뮬레이터입니다. 플랫폼 UI를 그대로 쓰면서도 렌더링이 빠르고, 설정이 텍스트 파일 하나라 dotfiles로 관리하기 좋습니다.

#### Ghostty 설정

[`~/.config/ghostty/config`](https://github.com/rhseung/dotfiles/blob/main/dot_config/ghostty/config)에 씁니다. 앱에서 :keys[cmd ,]로도 열 수 있습니다.

ghostty 설정은 `font-family`에 콤마로 폴백을 나열하는 흔한 문법이 아니라, 아래처럼 줄마다 하나씩 써야 합니다.

`ghostty +list-themes`를 실행하면 쓸 수 있는 테마를 확인할 수 있습니다. 또한 `~/.config/ghostty/themes/`에 커스텀 테마를 직접 넣을 수 있습니다.

## Fonts

### [Pretendard](https://cactus.tistory.com/306)

Pretendard는 San Francisco와 Apple SD 산돌고딕 Neo가 없는 환경에서 두 글꼴을 대신하는, system-ui 대체용 글꼴입니다. 본문용 한글 산세리프로서 여러 곳에서 쓰입니다.

[Pretendard GOV](https://github.com/orioncactus/pretendard/tree/main/packages/pretendard-gov)는 그중에서도 범정부 디자인시스템(KRDS)의 표준 글꼴로 쓰이도록 다듬은 판입니다. 정부 웹사이트와 앱, 각종 증명서에 쓰이는 만큼 한 글자도 잘못 읽히면 안 되므로, 헷갈리는 글자를 서로 다르게 그렸습니다. 대문자 I와 소문자 l, 숫자 1이 서로 구분되고, O와 0, w와 vv도 모양이 다릅니다. 이 블로그에서도 쓰고 있습니다.

### [IBM Plex Sans KR](https://fonts.google.com/specimen/IBM+Plex+Sans+KR)

IBM이 만든 오픈소스 산세리프 [Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans)의 한글 지원 버전입니다. Pretendard보다 개성이 있어서, 같은 글이라도 분위기를 바꾸고 싶을 때 문서용으로 씁니다.

### [Monaspace](https://monaspace.githubnext.com/)

GitHub가 만든 코딩용 폰트로, 네오그로테스크 산세리프 Neon, 휴머니스트 산세리프 Argon, 슬래브 세리프 Xenon, 손글씨 Radon, 기계식 산세리프 Krypton의 다섯 variant가 있습니다.

다섯 variant의 폭이 같아서 코드 안에서 서체를 섞어도 격자가 어긋나지 않습니다. 여기에 좁은 글자 옆의 여백을 넓은 글자에 내주어, 고정폭 특유의 듬성듬성한 느낌 없이 균일하게 보이게 하는 Texture Healing이 구현되어 있습니다.

### [MonoLisa](https://www.monolisa.dev/)

MonoLisa는 유료 코딩 폰트입니다. 위의 Monaspace 같은 네오그로테스크 계열과 달리 글자마다 개성이 있어서, 오래 봐도 눈이 덜 피로하고 가독성도 좋습니다. Ligature와 OpenType feature 지원도 폭넓어서 취향대로 켜고 끌 수 있습니다.

#### Nerd Font 글리프

MonoLisa는 Nerd Font 글리프를 담고 있지 않습니다. [MonoLisa FAQ](https://www.monolisa.dev/faq#how-to-enable-nerd-fonts-with-monolisa)는 폰트를 직접 패치하기보다 폴백 폰트를 두는 쪽을 권합니다. 패치본은 MonoLisa를 새로 받을 때마다 다시 만들어야 하기 때문입니다.

아이콘 글리프만 담은 Symbols Nerd Font가 그 폴백입니다.

[VS Code](#visual-studio-code)는 `fontFamily`에 콤마로 잇습니다.

```json
"terminal.integrated.fontFamily": "''MonoLisaCode'', ''Symbols Nerd Font Mono'', ''Pretendard GOV Variable'', Menlo, Monaco, ''Courier New'', monospace"
```

[Ghostty](#ghostty)는 `font-family`를 줄마다 하나씩 쌓아 폴백을 만듭니다.

```
font-family = "MonoLisaCode"
font-family = "Symbols Nerd Font Mono"
font-family = "Pretendard GOV Variable"
```

폴백이 통하지 않는 환경에서는 [nerd-fonts의 font-patcher](https://github.com/ryanoasis/nerd-fonts#font-patcher)로 폰트에 글리프를 직접 넣습니다. variable 폰트는 받지 않으므로 `MonoLisa-Regular.ttf` 같은 static instance를 넘깁니다.

```zsh
git clone --depth 1 https://github.com/ryanoasis/nerd-fonts.git
cd nerd-fonts

./font-patcher ~/Library/Fonts/MonoLisa-Regular.ttf --complete
```

패치된 폰트가 `~/Library/Fonts`에 새로 생기면, 그 이름을 터미널과 에디터 설정의 `font-family`에 지정합니다.

### [0xProto](https://github.com/0xType/0xProto)

코드 가독성에 초점을 맞춘 오픈소스 코딩 폰트입니다. `0`/`O`, `1`/`l`/`I`처럼 헷갈리는 글자를 확실히 구분하고, [Monaspace](#monaspace)와 같은 Texture Healing으로 좁은 글자 옆 넓은 글자를 미세하게 줄여 균일하게 보이게 합니다. 또한 Ligature를 지원하되 글자 형태를 완전히 바꾸어 혼동을 주는 방식은 피하도록 설계한 점이 특징입니다.

## 셸 환경

### [chezmoi](https://www.chezmoi.io/)

[`.zshrc`](https://github.com/rhseung/dotfiles/blob/main/dot_zshrc), [`.gitconfig`](https://github.com/rhseung/dotfiles/blob/main/private_dot_gitconfig), ghostty config, VS Code `settings.json` 같은 dotfiles를 한곳에 모아 관리합니다. 아래 나오는 셸 초기화 줄과 플러그인 로드 순서는 전부 `dot_zshrc`에 들어 있습니다. 또한 git과 연동되어, 새 환경에서 `chezmoi init --apply <repo>`로 설정을 가져올 수 있습니다.

```zsh
chezmoi init
chezmoi add ~/.zshrc
chezmoi apply
```

### [fzf](https://github.com/junegunn/fzf)

fzf는 범용 fuzzy finder이자 대화형 CLI다.

- `ctrl+r`: 히스토리 검색
- `ctrl+t`: 파일 검색해서 커맨드에 끼워넣기

### [zoxide](https://github.com/ajeetdsouza/zoxide)

`cd`를 대신하는 도구입니다. 한 번 방문한 디렉터리를 기억해 두었다가, 이름 일부만 입력해도 그중 가장 자주 간 곳으로 바로 이동합니다.

```zsh
z proj   # ~/dev/my-project 같은 곳으로 바로 이동합니다
```

### [Starship](https://starship.rs/)

어떤 셸에서든 쓰는 프롬프트입니다. 가볍고 빠르면서 원하는 대로 커스터마이징할 수 있습니다. 지금 디렉터리가 git 저장소면 브랜치와 변경 상태를, 언어별 프로젝트면 그 언어 버전을 바로 띄웁니다.

가장 많이 쓰이는 [Powerlevel10k](https://github.com/romkatv/powerlevel10k)도 있지만, 무겁기도 하고 Starship의 기본값이 워낙 예뻐서 Starship을 씁니다. 설정이 TOML 파일 하나라 [chezmoi](#chezmoi)로 관리하기에도 좋습니다. 설정은 [starship.toml](https://github.com/rhseung/dotfiles/blob/main/dot_config/starship.toml)입니다.

### Zsh

#### 플러그인

`fzf-tab`은 zsh의 기본 선택 메뉴를 [fzf](#fzf)로 교체하는 플러그인이라 fzf가 먼저 설치되어 있어야 합니다. 로드 순서가 까다롭습니다.

- `zsh-completions`는 `FPATH`에 추가되므로 `compinit` 앞
- `fzf-tab`은 `compinit` 뒤이면서, 위젯을 감싸는 `zsh-autosuggestions`와 `zsh-syntax-highlighting`보다 앞
- `zsh-syntax-highlighting`은 `zsh-history-substring-search`보다 먼저

경로에 쓰는 `$HOMEBREW_PREFIX`는 [Homebrew](#homebrew) 설정 때 넣은 `brew shellenv`가 채우므로 Intel과 ARM을 가리지 않습니다. `zsh-history-substring-search`는 위/아래 화살표에 `bindkey`를 따로 걸어야 동작합니다.

- [zsh-completions](https://github.com/zsh-users/zsh-completions): 기본 zsh에 없는 커맨드용 자동완성 정의 모음
- [zsh-autosuggestions](https://github.com/zsh-users/zsh-autosuggestions): 히스토리 기반으로 입력 중인 줄 뒤에 회색 제안을 띄웁니다.
- [zsh-syntax-highlighting](https://github.com/zsh-users/zsh-syntax-highlighting): 입력하는 즉시 명령어, 경로에 문법 강조를 입힙니다.
- [zsh-history-substring-search](https://github.com/zsh-users/zsh-history-substring-search): 위/아래 화살표로 지금까지 입력한 부분 문자열을 포함하는 히스토리만 검색합니다.
- [zsh-you-should-use](https://github.com/MichaelAquilina/zsh-you-should-use): 방금 입력한 명령을 등록된 alias로 대체할 수 있으면 알려줍니다
- [fzf-tab](https://github.com/Aloxaf/fzf-tab): tab 자동완성 목록을 fzf로 교체해 검색합니다

## CLI 도구

### [ripgrep](https://github.com/BurntSushi/ripgrep)

`grep`의 개선판입니다. `.gitignore`를 자동으로 인식해 검색할 필요가 없는 파일은 건너뛰고, 성능도 개선되어 훨씬 빠르게 검색합니다.

### [fd](https://github.com/sharkdp/fd)

`find`의 개선판입니다. 옵션 없이 이름 일부만 입력해도 파일을 찾고, `.gitignore`도 그대로 존중합니다.

### [bat](https://github.com/sharkdp/bat)

`cat`의 개선판입니다. syntax highlighting과 line number, layout을 적용해 보기 좋게 출력합니다. git 저장소 안에서는 변경된 줄까지 표시합니다.

### [eza](https://eza.rocks/)

`ls`의 개선판입니다. 아이콘, 트리 보기, git 상태 표시가 기본으로 붙습니다.

### [micro](https://micro-editor.github.io/)

`nano`의 개선판입니다. 마우스로 커서를 옮기고 드래그로 선택하고 스크롤할 수 있으며, `ctrl+c`/`ctrl+v`/`ctrl+x` 같은 익숙한 키바인딩과 syntax highlighting까지 지원합니다.

### [jq](https://jqlang.org/)

가볍고 유연한 JSON 프로세서입니다. API 응답이나 설정 파일을 셸에서 바로 조회합니다.

### [yq](https://mikefarah.github.io/yq/)

`jq`와 같은 문법을 쓰는 YAML 프로세서입니다. `jq`가 다루지 못하는 YAML, TOML, XML 설정 파일을 셸에서 바로 조회합니다.

### [tldr](https://tldr.sh/)

man 명령 대신 쓰는 CLI입니다. 옵션 전체를 길게 나열하지 않고 예시 위주로 보여주므로 사용법을 빠르게 파악할 수 있습니다.

```zsh
tldr tar
```

### [agent-browser](https://agent-browser.dev/)

AI 에이전트를 위한 브라우저 자동화 CLI입니다. 출력이 짧아 컨텍스트를 적게 쓰고 속도도 빠릅니다.

```zsh
# 첫 실행 전에 Chrome을 따로 받습니다
agent-browser install
```

### [CleanMyMac CLI](https://github.com/MacPaw/cleanmymac-cli)

[CleanMyMac](#setapp)을 만든 MacPaw가 배포하는 디스크 정리 CLI입니다. `clean`은 Homebrew, npm, uv, Xcode가 남긴 공용 캐시를 지우고, `purge`는 프로젝트 폴더 안에 쌓인 `node_modules`, `.next`, `target` 같은 빌드 산출물을 지웁니다. 두 명령 모두 삭제하기 전에 대상 목록을 보여주고 사용자의 확인을 받습니다.

```zsh
# check
cleanmymac --version
```

## 버전 관리

### [Git](https://git-scm.com/)

버전 관리 시스템입니다. [Xcode Command Line Tools](#xcode-command-line-tools)를 설치할 때 같이 깔리지만, 최신 버전을 쓰려면 Homebrew로 설치하는 것이 좋습니다.

`/opt/homebrew/bin`이 `/usr/bin`보다 PATH 앞에 있으면 Homebrew로 설치한 git을 정상적으로 인식합니다.

```zsh
# PATH order
which -a git

# check
git --version
```

#### Git 설정

[`.gitconfig`](https://github.com/rhseung/dotfiles/blob/main/private_dot_gitconfig)에 모았습니다. 이름과 이메일은 [커밋 서명](#커밋-서명)까지 했다면 서명 키의 이메일과 맞춰야 합니다. 서명은 1Password의 `op-ssh-sign`이 맡아서 `gpg.format`이 `ssh`다.

diff 페이저는 [delta](#delta)로 두고, 머지 충돌은 `zdiff3`로 바꿉니다. `zdiff3`은 conflict 이전의 원본 내용까지 같이 보여주어 판단하기가 더 쉽습니다. git에 내장된 옵션이라 따로 설치할 건 없습니다.

macOS가 폴더마다 생성하는 `.DS_Store`는 전역 `.gitignore`에 적는 것이 낫습니다. [`~/.config/git/ignore`](https://github.com/rhseung/dotfiles/blob/main/dot_config/git/ignore)가 기본 전역 gitignore입니다.

### [GitHub CLI](https://cli.github.com/)

GitHub의 PR, 이슈, 릴리스 같은 기능을 터미널에서 다루는 도구입니다. 브라우저를 열지 않아도 되고, 사람이 쓰기도 AI Agent가 쓰기도 쉽습니다.

`gh auth login`으로 한 번 로그인해 두면 git push와 pull에도 그 인증을 씁니다.

### [serie](https://github.com/lusingander/serie)

git 커밋 그래프를 터미널에서 보여주는 TUI입니다. `git log --graph`보다 훨씬 보기 편합니다.

### [delta](https://dandavison.github.io/delta/)

`git diff` 출력을 개선해서 보여주는 페이저입니다. 좌우로 나란히 배치하고 syntax highlighting까지 적용해 훨씬 읽기 편합니다.

## 언어 환경

### [Mise](https://mise.jdx.dev/)

Node, Python, Rust 같은 런타임 버전을 프로젝트마다 고정하는 버전 관리자입니다. nvm, pyenv, fvm처럼 언어마다 따로 깔던 버전 관리자를 하나로 합쳤습니다. 여기서 그치지 않고 [direnv](https://mise.jdx.dev/direnv.html)와 [Make](https://www.gnu.org/software/make/)까지 겸합니다.

#### [설치](https://mise.jdx.dev/installing-mise.html)

Homebrew로 설치할 수도 있지만, `mise self-update` 명령이 동작하려면 직접 설치하는 것이 좋습니다.

```zsh
curl https://mise.run | sh

# check
mise --version
```

activate 줄은 [dot_zshrc](https://github.com/rhseung/dotfiles/blob/main/dot_zshrc)에, shims 방식은 [dot_zprofile](https://github.com/rhseung/dotfiles/blob/main/dot_zprofile)에 따로 있습니다. 인터랙티브 셸은 `activate`가 처리하고, GUI 앱이나 비인터랙티브 셸은 shims라야 인식합니다.

[셸 자동완성](https://mise.jdx.dev/cli/completion.html)도 같이 설정합니다. `--install`은 해당 셸이 찾는 위치에 자동완성 스크립트를 써 두고, zsh의 `fpath+=`처럼 한 줄이 더 필요하면 그 줄을 따로 출력합니다.

```zsh
mise completion zsh --install
```

#### [Dev Tools](https://mise.jdx.dev/dev-tools/)

프로그래밍 언어는 전부 Mise로 전역 설치(`mise use -g <tool>`)합니다.

- [Node.js](https://nodejs.org/): `node@lts`
- [Python](https://www.python.org/): `python@latest`
- [Rust](https://www.rust-lang.org/): `rust@latest`
- [Java](https://adoptium.net/): `java@latest`, Temurin 배포판으로 받아옵니다
- [Flutter](https://flutter.dev/): `flutter@latest`

또한 nvm, pyenv, fvm처럼 언어별로 따로 설치하던 버전 관리자를 Mise로 대신합니다. 프로젝트마다 `[tools]`를 다르게 두면 디렉터리를 옮길 때 버전이 자동으로 바뀝니다.

```toml
# project-a/mise.toml
[tools]
node = "24"
```

```zsh
cd project-a && node --version   # v24.x
cd ../project-b && node --version   # mise.toml이 없으면 전역 버전을 씁니다
```

#### [Environments](https://mise.jdx.dev/environments/): [direnv](https://direnv.net/) 대체

`mise.toml`의 `[env]`에 환경변수를 적어 두면 그 디렉터리에 들어갈 때 자동으로 적용됩니다.

```toml
[env]
DATABASE_URL = "postgres://localhost/dev"
```

기본값은 `default` 키로 지정합니다.

```toml
[env]
NODE_ENV = { default = "development" }
```

`required = true`는 값을 채우지 않고 값이 있는지만 검사합니다.

```toml
[tasks.deploy]
env = { ASC_KEY_ID = { required = true } }
run = "./deploy.sh"
```

`redact = true`를 붙이면 값을 출력에 노출하지 않아 보안을 유지합니다.

```toml
redactions = ["*_TOKEN", "*_KEY"]

[env]
DATABASE_URL = { value = "postgres://user:pass@localhost/dev", redact = true }
```

#### [Tasks](https://mise.jdx.dev/tasks/): [Make](https://www.gnu.org/software/make/) 대체

`[tasks]`에 자주 쓰는 스크립트를 적어 두고 실행할 수 있습니다.

```toml
[tasks.dev]
run = "bun run dev"
```

`sources`와 `outputs`를 지정하면 입력이 바뀌지 않은 태스크는 건너뜁니다. 타임스탬프로 재실행 여부를 정하는 [Make](https://www.gnu.org/software/make/)의 핵심 기능과 같습니다.

```toml
[tasks.build]
sources = ["src/**/*.ts"]
outputs = ["dist/**"]
run = "bun build"
```

#### [Backends](https://mise.jdx.dev/dev-tools/backends/)

언어 런타임뿐 아니라 개별 도구도 mise로 설치할 수 있습니다. `npm:prettier`, `pipx:black`, `cargo:ripgrep`, `go:golang.org/x/tools/gopls`, `ubi:owner/repo`처럼 백엔드를 접두어로 붙이면 해당 생태계의 패키지 매니저를 이용해 설치합니다. 이 글에서 `uv tool install`로 설치하는 [claude-swap](#claude-swap)도 원래는 여기로 통합할 수 있습니다.

```toml
[tools]
"npm:prettier" = "latest"
"cargo:ripgrep" = "latest"
```

#### [Hooks](https://mise.jdx.dev/hooks.html)

Enter, Leave, Preinstall, Postinstall, Watch 같은 이벤트에 명령을 실행합니다.

단순한 이벤트뿐 아니라 여러 종류의 이벤트를 지원합니다.

- `cd`, `enter`, `leave`, `preinstall`, `postinstall`
  ```toml
  [hooks]
  enter = "echo ''프로젝트에 진입했습니다''"
  leave = "echo ''프로젝트에서 나갔습니다''"
  postinstall = "echo ''설치가 끝났습니다''"
  ```
- Dev Tool 레벨의 `postinstall`
  ```toml
  [tools]
  node = { version = "20", postinstall = "npm install -g pnpm" }
  python = { version = "3.12", postinstall = "pip install pipx" }
  ```
- Task

#### [Lockfile](https://mise.jdx.dev/dev-tools/mise-lock.html)

npm의 `package-lock.json`, Rust의 `Cargo.lock`과 같은 역할을 하는 Mise의 Lockfile입니다.

`lockfile = true`를 설정해 두면 설치하거나 업그레이드할 때마다 자동으로 갱신되고, 직접 만들려면 `mise lock`을 실행합니다.

### [Bun](https://bun.com/)

JavaScript 런타임 겸 패키지 매니저입니다. Node를 대신하면서 번들러와 테스트 러너까지 포함합니다.

Mise로도 설치할 수 있지만 직접 설치합니다. `bun upgrade`가 그대로 동작하고, 설치 스크립트가 zsh 자동완성까지 같이 설정합니다.

```zsh
curl -fsSL https://bun.com/install | bash

# check
bun --version
```

설치 스크립트가 [`~/.zshrc`](https://github.com/rhseung/dotfiles/blob/main/dot_zshrc)에 `BUN_INSTALL` PATH와 자동완성 소스 줄을 추가합니다.

### [uv](https://docs.astral.sh/uv/)

Python 패키지, 프로젝트 관리자입니다. pip, virtualenv, pipx, poetry가 나눠 하던 일을 하나로 합쳤고, Rust로 짜여 설치가 눈에 띄게 빠릅니다.

버전 관리는 Mise로도 할 수 있지만, uv가 패키지 설치와 가상환경, 의존성 잠금(`uv.lock`)까지 전부 처리하기 때문에 Python 프로젝트는 uv를 씁니다.

Mise와 같은 이유로 직접 설치합니다. Homebrew로 설치하면 `uv self update`가 동작하지 않습니다.

```zsh
curl -LsSf https://astral.sh/uv/install.sh | sh

# check
uv --version
```

### [Ruff](https://docs.astral.sh/ruff/)

Python linter 겸 formatter입니다. flake8, isort, black이 나눠 하던 일을 하나로 합쳤고,
위의 uv를 만든 Astral이 개발해 Rust로 작성되어 있습니다.

### [Pyrefly](https://pyrefly.org/)

Meta가 만든 빠른 Python 타입 체커이자 language server로, Mypy를 대체합니다.
그 덕분에 같은 Meta가 만든 [PyTorch에서도 Pyrefly가 문제없이 동작합니다](https://pytorch.kr/blog/2026/pyrefly-now-type-checks-pytorch/).

- [설치](https://pyrefly.org/en/docs/installation/)
- [VS Code용 Extension](https://marketplace.visualstudio.com/items?itemName=meta.pyrefly)

### [fnox](https://github.com/jdx/fnox)

`.env`에 평문으로 두던 비밀값을 암호화해 저장소에 커밋할 수 있게 하는 secret manager입니다. 1Password, AWS Secrets Manager 같은 원격 저장소를 지원해서 씁니다. Mise처럼 디렉토리에 들어가면 자동으로 불러옵니다.

```zsh
mise use -g fnox
```

```toml
# fnox.toml
[providers.onepassword]
type = "1password"

[secrets]
DATABASE_URL = { provider = "onepassword", value = "op://vault/item/field" }
```

## [Claude](https://claude.com/product/overview)

Anthropic이 만든 LLM입니다. 다른 LLM을 전부 써 봤지만 가장 취향에 맞고 성능도 좋다고 생각해 쓰고 있습니다.

### [설치](https://claude.com/download)

- [Terminal](https://code.claude.com/docs/ko/overview)
  ```zsh
  curl -fsSL https://claude.ai/install.sh | bash
  ```
- [Desktop app](https://claude.ai/api/desktop/darwin/universal/dmg/latest/redirect?utm_source=claude_code&utm_medium=docs)
- [VS Code Extension](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code)

```zsh
# Desktop 앱에 등록해 둔 MCP 서버를 그대로 가져옵니다
claude mcp add-from-claude-desktop
```

### [claude-swap](https://github.com/realiti4/claude-swap)

Claude Code 계정을 여러 개 쓸 때 계정을 쉽게 전환하는 CLI입니다. 계정마다 OAuth 토큰을 macOS Keychain에 따로 보관해 두고, 전환할 때는 해당 계정의 로그인 정보만 교체합니다. MCP 서버 같은 공유 설정은 그대로 남습니다.

[Ruff](#ruff), [Pyrefly](#pyrefly)와 달리 Homebrew에 formula가 없어서 uv로 설치합니다. dotfiles의 [`uv-tools.txt`](https://github.com/rhseung/dotfiles/blob/main/uv-tools.txt)에 이름을 적어 두면 `chezmoi apply`가 이 명령을 대신 실행합니다.

```zsh
uv tool install claude-swap

# check
cswap --version
```

계정마다 로그인한 뒤 `cswap add`로 등록해 두면, `cswap list`로 계정별 5시간/7일 사용률과 리셋 시각을 확인할 수 있습니다.

```zsh
# 로그인한 계정을 등록합니다
cswap add

# 계정별 사용률을 확인합니다
cswap list

# 2번 계정으로 전환합니다
cswap switch 2
```

`cswap auto`를 켜 두면 사용률이 임계값(기본 90%)에 가까워질 때 자동으로 전환합니다. `best`(기본값) 전략은 여유가 가장 많은 계정으로, `consume-first`는 주간 한도가 가장 먼저 리셋되는 계정으로 옮깁니다. 임계값 근처에서 전환이 반복되지 않도록 cooldown과 hysteresis margin이 설정되어 있습니다.

```zsh
cswap auto --threshold 80
```

### [CLAUDE.md](https://docs.claude.com/ko/docs/claude-code/memory)

전역 CLAUDE.md는 모든 프로젝트와 모든 세션에 영향을 주기 때문에, 글로벌하게 적용될 룰을 적어두면 좋습니다. 경로는 `~/.claude/CLAUDE.md`이고, 지금 쓰는 건 [dot_claude/CLAUDE.md](https://github.com/rhseung/dotfiles/blob/main/dot_claude/CLAUDE.md)다.

CLI 도구 선호, 커밋 규칙, 주석 규칙 세 가지를 적어 뒀습니다. 셋 다 어겼을 때 되돌리는 비용이 크기 때문에, 프로젝트마다 다시 쓰지 않도록 전역에 두었습니다.

### [Skills](https://docs.claude.com/ko/docs/claude-code/skills)

아래는 추천하는 스킬입니다.

- [Superpowers](https://github.com/obra/superpowers): software development methodology 도입
- [k-skill](https://github.com/NomaDamas/k-skill): SRT, KTX, KBO, 당근, 쿠팡, 카톡, 정부24, 홈택스 등등 한국의 서비스와 관련된 스킬 모음집
- [Emil Kowalski''s Skills](https://emilkowal.ski/skill): 애니메이션과 디자인에 관련된 스킬
- [Humanize KR](https://github.com/epoko77-ai/im-not-ai): AI가 쓴 한글을 사람 글처럼 윤문하는 Claude 스킬
- [Humanizer](https://github.com/blader/humanizer): 위와 같은 역할을 하는 영어용 스킬
- [ponytail](https://github.com/dietrichgebert/ponytail): 베테랑 개발자처럼 코드 과잉 구현을 막고 간결하게 짜는 스킬
- [Todoist](https://www.todoist.com/ko/cli): [아래의 CLI](#cli)가 설치하는 스킬. 할 일 목록을 읽고 씁니다

## [Todoist](https://todoist.com/)

할 일 관리 앱입니다. 자연어 처리 성능이 뛰어나고 편의 기능이 많아서 씁니다. 크로스 플랫폼과 동기화도 잘 지원합니다.

### [CLI](https://www.todoist.com/ko/cli)

Doist가 만든 공식 CLI입니다. 터미널에서 AI Agent가 Todoist를 사용할 수 있게 하기 위해 개발되었습니다.

```zsh
td auth login

# check
td auth status
td today
```

셸 자동 완성도 같이 붙입니다.

```zsh
td completion install
```

### 스킬

스킬을 설치하면 [Claude Code](#claude)가 같은 목록을 읽고 씁니다. 에이전트가 만든 할 일이 도구별로 흩어지지 않습니다.

```zsh
td skill install claude-code

# check
td skill list
```

## [Vercel](https://vercel.com/)

이 블로그를 배포하는 곳입니다. GitHub 저장소를 연결해 두면 push할 때마다 preview 배포가 생기고, 기본 브랜치는 production으로 배포됩니다.

### [CLI](https://vercel.com/docs/cli)

대시보드에서 하던 일을 터미널에서 합니다. AI Agent가 쓰기도 쉽습니다.

```zsh
vercel login

# check
vercel whoami
```

프로젝트 폴더에서 한 번 연결해 둡니다. `.vercel/`이 생기고 이후 명령이 그 프로젝트를 가리킵니다.

```zsh
vercel link
```

대시보드에 넣어 둔 환경 변수는 손으로 옮기지 않고 받아옵니다. 파일명을 지정하지 않으면 `.env.local`에 저장됩니다.

```zsh
vercel env pull
```

배포 목록과 로그도 브라우저 없이 봅니다.

```zsh
vercel ls
vercel logs <deployment-url>
```
' WHERE slug = 'mac-settings';--> statement-breakpoint
UPDATE posts SET body = '
블로그를 새로 깔면 제일 먼저 하는 일이 이거다. 글 하나를 만들어서 쓸 수 있는 걸 전부 넣어보고,
뭐가 깨지는지 본다. 깨진 건 대개 스타일 하나가 빠졌거나 플러그인이 안 붙은 거다.

# 제목 1

## 제목 2

### 제목 3

#### 제목 4

##### 제목 5

###### 제목 6

### 제목에 `코드`와 [링크](/ko/posts)를 넣으면

앵커가 어떻게 잡히는지도 같이 본다.

## 문단과 줄바꿈

문단은 빈 줄로 나뉜다. 이 문장은 위 문단과 별개다.

한 문단 안에서 줄을 끊으려면 역슬래시를 쓴다.\
이 줄은 같은 문단의 새 줄이다.

이스케이프도 된다 -- \*별표는 별표로\*, \_밑줄은 밑줄로\_, \`백틱은 백틱으로\`.

## 인라인 서식

**굵게**, _기울임_, **_굵은 기울임_**, ~~취소선~~, `인라인 코드`,
그리고 백틱이 든 코드 `` `이렇게` ``.

HTML 도 그대로 산다 -- H:sub[2]O, x:sup[2], :mark[형광펜],

:abbr[CSS]{title="Cascading Style Sheets"}, :kbd[Ctrl].

이모지도 나온다 🎉 🇰🇷 👨‍💻

## 링크

- 인라인 링크: [글 목록](/ko/posts)
- 제목 달린 링크: [프로젝트](/ko/projects ''마우스를 올리면 뜬다'')
- 참조식 링크: [Astro][astro] 와 [같은 참조를 두 번][astro]
- 그냥 URL: https://astro.build
- 꺾쇠 자동 링크는 MDX 에서 못 쓴다 -- `<` 를 JSX 로 읽는다. `[텍스트](주소)` 로 적는다.
- 같은 글 안 앵커: [목록으로](#목록)

[astro]: https://astro.build ''Astro 공식 사이트''

## 목록

### 순서 없는 목록

- 첫 항목
- 중첩도 된다
  - 두 번째 깊이
    - 세 번째 깊이
- `코드`와 **서식**이 든 항목

### 순서 있는 목록

1. 첫 항목
2. 두 번째
   1. 중첩된 번호
   2. 축이 흐트러지지 않아야 한다
3. 세 번째

5부터 시작하는 목록도 있다.

5. 다섯
6. 여섯
7. 일곱

### 느슨한 목록

- 항목 사이에 빈 줄이 있으면 각 항목이 문단이 된다.

- 그래서 이 항목은 위 항목과 간격이 넓다.

- 세 번째 항목.

### 항목 안에 블록 넣기

1. 코드 블록을 품은 항목

   ```sh
   bun run dev
   ```

2. 인용을 품은 항목

   > 목록 안에서도 인용은 인용이다.

3. 표를 품은 항목

   | 키  | 값  |
   | --- | --- |
   | a   | 1   |

### 체크박스

- [x] 끝낸 일
- [ ] 안 끝낸 일
- [ ] 체크박스가 글머리와 같은 축에 서는지

## 인용

> 좋은 코드는 아예 쓰지 않은 코드다.
>
> > 인용 안의 인용.
>
> 인용 안에서도 **서식**과 `코드`가 살고, 목록도 들어간다.
>
> - 첫 항목
> - 두 번째 항목
>
> ```ts
> const quoted = true;
> ```

## 코드

### 인라인

인라인은 `const x = 1` 처럼.

### 언어를 적은 블록

```ts
type Shortcut = readonly string[];

export function press(keys: Shortcut): string {
  return keys.map((key) => key.toUpperCase()).join('' + '');
}
```

```sh
bun run dev
```

```diff
- const old = ''지운 줄'';
+ const next = ''더한 줄'';
```

### 언어를 안 적은 블록

```
plain text
  들여쓰기가 그대로 남는다
```

### 가로로 긴 블록

가로로 긴 줄은 블록 안에서 스크롤돼야 한다.

```ts
export const wide = {
  alpha: 1,
  bravo: 2,
  charlie: 3,
  delta: 4,
  echo: 5,
  foxtrot: 6,
  golf: 7,
  hotel: 8,
  india: 9,
};
```

## 표

### 기본

| 컬렉션     | 원본                                 | 언어 처리 |
| ---------- | ------------------------------------ | --------- |
| `posts`    | `content/posts/<slug>/<lang>.mdx`    | 파일 이름 |
| `projects` | `content/projects/<slug>/<lang>.mdx` | 파일 이름 |

### 정렬

| 왼쪽   |  가운데   |    오른쪽 |
| :----- | :-------: | --------: |
| left   |  center   |     right |
| 짧게   | 조금 길게 | 아주 길게 |
| `code` | **굵게**  |  _기울임_ |

### 가로로 긴 표

| 키     | 맥                                        | 윈도우                                              | 리눅스                                              | 비고      | 추가 | 더  | 또  | 계속 |
| ------ | ----------------------------------------- | --------------------------------------------------- | --------------------------------------------------- | --------- | ---- | --- | --- | ---- |
| 팔레트 | :keys[cmd shift p] | :keys[ctrl shift p]{os=win} | :keys[ctrl shift p]{os=win} | 전부 같다 | a    | b   | c   | d    |
| 저장   | :keys[cmd s]          | :keys[ctrl s]{os=win}          | :keys[ctrl s]{os=win}          | 습관      | e    | f   | g   | h    |

## 단축키

:keys[cmd shift p] 하나면 나머지는 거기서 다 찾을 수 있다. 취소는
:keys[esc], 확정은 :keys[enter].

## 수식

### 문장 안에서

문장 안에 $E = mc^2$ 처럼 넣는다.

### 따로 떼서

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

### 여러 줄 정렬

$$
\begin{aligned}
f(x) &= (x+1)^2 \\
     &= x^2 + 2x + 1
\end{aligned}
$$

## 이미지

### 그대로 넣기

![가로 사진 560x320](https://picsum.photos/seed/plain/560/320)

### 링크로 감싸기

제목을 달고 링크로 감싼 이미지.

[![같은 사진 560x320 을 링크로 감쌌다](https://picsum.photos/seed/plain/560/320 ''마우스를 올리면 뜬다'')](/ko/projects)

### 캡션 달기

:::figure{caption="캡션은 본문보다 작고 흐리게, 본문과 같은 축에 선다"}

![캡션이 달린 가로 사진 560x320](https://picsum.photos/seed/plain/560/320)

:::

### 비율별

원격 이미지는 `astro:assets` 최적화를 안 탄다 - 아래 넷은 picsum 이 주는 그대로다.
화면 폭을 줄여가며 어디서 깨지는지 보라고 넣어뒀다.

첫 장만 본문보다 커서 폭에 맞춰 줄고, 나머지 셋은 원본이 작아 그 크기 그대로 선다.

![가로로 긴 파노라마 2400x600](https://picsum.photos/seed/pano/2400/600)

![본문보다 좁은 600x400](https://picsum.photos/seed/mid/600/400)

![좁고 세로로 긴 300x450](https://picsum.photos/seed/tallish/300/450)

![원본이 작은 160x120](https://picsum.photos/seed/thumb/160/120)

---

## MDX

### 중괄호 표현식

중괄호는 표현식이다 -- 2 + 2 는 {2 + 2}, 오늘 연도는 {new Date().getFullYear()}.
글자로 쓰려면 이스케이프한다 \{ 이렇게 \}.

### Callout

:::callout{tone="note" title="참고"}

`Callout` 은 문단 흐름을 끊고 하나를 강조한다. 안에서도 목록과 `코드`가 그대로 산다.

- 첫 항목
- 두 번째 항목

:::

:::callout{tone="tip" title="팁"}

:keys[caps] 를 :keys[ctrl] 로 바꾸면 새끼손가락이 산다.

:::

:::callout{tone="important" title="중요"}

GitHub 의 알림 다섯 종을 그대로 따른다 - note, tip, important, warning, caution.

:::

:::callout{tone="warning" title="주의"}

:keys[cmd q] 와 :keys[cmd w] 는 한 칸 차이다.

:::

:::callout{tone="caution" title="위험"}

되돌릴 수 없는 일에만 쓴다. 다섯 개가 다 흔해지면 아무것도 안 눈에 띈다.

:::

### Stats

:::stats
::stat{value="23" label="매핑된 키"}
::stat{value="0px" label="정렬 편차"}
::stat{value="5" label="스토리"}
:::

### Steps

::::steps

:::step{title="글을 만든다"}

`src/content/posts/<slug>/` 에 `index.ts` 와 `ko.mdx` 를 두면 라우트가 생긴다.
번역이 없는 언어에서는 원문 위에 안내가 붙는다.

:::

:::step{title="문법을 넣는다"}

표, 수식, 각주, 체크박스까지 한 번에 확인한다.

:::

:::step{title="깨진 걸 고친다"}

대개 `prose` 스타일 하나가 빠져 있다.

:::

::::

### Detail

:::details{summary="전체 키 목록"}

:keys[cmd] :keys[opt] :keys[ctrl]
:keys[shift] :keys[caps] :keys[fn]
:keys[enter] :keys[tab] :keys[backtab]
:keys[backspace] :keys[del] :keys[esc]
:keys[space] :keys[up] :keys[down]
:keys[left] :keys[right] :keys[pageup]
:keys[pagedown] :keys[home] :keys[end]
:keys[eject] :keys[win]

:::

## 구분선

세 개 이상의 하이픈이 한 줄에 있으면 구분선이다. 위 이미지와 MDX 사이에도 하나 있다.

---

## 각주

각주는 이렇게 달고[^1], 여러 개도 된다[^2]. 본문 순서와 상관없이 아래에 모인다.

여기까지 멀쩡하면 글을 써도 된다.

[^1]: 첫 각주. 안에서도 `코드`와 [링크](/ko/posts)가 산다.

[^2]: 둘째 각주.
' WHERE slug = 'hello-world';
