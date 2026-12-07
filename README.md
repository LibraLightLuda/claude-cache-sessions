# Claude Cache Sessions

VS Code Command Palette에서 Claude Code의 메인 대화를 1시간 또는 5분 프롬프트 캐시 TTL로 시작합니다.

## 설치

1. 데스크톱 VS Code 1.85 이상과 Claude Code CLI를 준비합니다. 터미널에서 `claude --version`을 실행해 **v2.1.242 이상**인지 확인합니다. 처음 사용하는 경우 `claude`를 실행하고 로그인합니다.
2. GitHub의 [최신 릴리즈](https://github.com/LibraLightLuda/claude-cache-sessions/releases/latest)에서 **Assets**의 `.vsix` 파일을 내려받습니다.
3. Windows와 Linux에서는 `Ctrl+Shift+P`, macOS에서는 `Cmd+Shift+P`를 눌러 Command Palette를 엽니다.
4. `Extensions: Install from VSIX...`를 실행하고 다운로드한 파일을 선택합니다.

터미널에서 설치하려면 VSIX가 있는 폴더에서 다음을 실행합니다.

```sh
code --install-extension claude-cache-sessions-0.1.0.vsix
```

### CLI 설치 중 `DEP0169` 경고가 표시되는 경우

일부 VS Code 버전에서는 CLI가 VSIX 설치 후 Marketplace 메타데이터를 조회할 때 `DEP0169`를 출력합니다. VS Code 화면의 `Extensions: Install from VSIX...`를 사용하면 해당 CLI 명령을 거치지 않고 설치할 수 있습니다. [VS Code 이슈](https://github.com/microsoft/vscode/issues/326998)

Windows PowerShell에서 CLI 설치를 계속 사용하려면 다음 명령을 실행합니다. 설치 중 `DEP0169`만 제외하고, 완료되면 기존 `NODE_OPTIONS` 값을 복원합니다. 다른 경고와 설치 오류는 계속 표시됩니다. [Node.js 옵션 문서](https://nodejs.org/api/cli.html#--disable-warningcode-or-type)

```powershell
$previousNodeOptions = $env:NODE_OPTIONS
try {
    $env:NODE_OPTIONS = ($previousNodeOptions + ' --disable-warning=DEP0169').Trim()
    code --install-extension .\claude-cache-sessions-0.1.0.vsix
} finally {
    $env:NODE_OPTIONS = $previousNodeOptions
}
```

## 사용

작업할 프로젝트 폴더를 VS Code에서 연 뒤 Command Palette에서 원하는 명령을 실행합니다.

| 명령 | 터미널 | `CLAUDE_CODE_PROMPT_CACHE_TTL` |
| --- | --- | --- |
| `Claude Code: New 1-Hour Cache Session` | `Claude Code [1h]` | `1h` |
| `Claude Code: New 5-Minute Cache Session` | `Claude Code [5m]` | `5m` |

두 명령을 차례로 실행하면 터미널 목록에서 `Claude Code [1h]`와 `Claude Code [5m]` 사이를 오갈 수 있습니다. 같은 명령을 다시 실행해도 별개의 새 대화가 시작됩니다. 세션을 끝낼 때는 Claude Code에서 `/exit`를 입력하거나 해당 터미널의 휴지통 버튼을 누릅니다.

확장은 `vscode.window.createTerminal({ env })`로 각 터미널과 그 자식 프로세스에만 TTL 값을 전달합니다. TTL은 메인 대화의 프롬프트 캐시 수명입니다. 다른 터미널과 사용자 환경 변수, Claude 설정 파일은 그대로 유지됩니다.

## Claude 실행 파일 경로 지정

기본값은 VS Code가 상속한 `PATH`의 `claude`입니다. 명령을 찾지 못하거나 설치본을 직접 선택하려면 Windows PowerShell에서 `Get-Command claude -CommandType Application`을 실행해 `Source` 값을 확인합니다. macOS·Linux에서는 `command -v claude`를 사용합니다.

Command Palette에서 `Preferences: Open User Settings (JSON)`을 실행하고 기존 설정에 다음 항목을 추가합니다. 예시 경로는 실제 설치 경로로 바꿉니다.

```json
{
  "claudeCacheSessions.executablePath": "C:\\Program Files\\Claude Code\\claude.exe"
}
```

Windows에서는 `.exe` 또는 npm의 `.cmd` 실행 파일을 사용할 수 있습니다. 공백이 있는 경로도 JSON 문자열 안에 그대로 입력합니다. 변경한 경로는 새로 시작하는 세션부터 적용됩니다.

## 캐시 확인

- Claude Code v2.1.251 이상에서는 첫 응답 후 `/usage`의 `Prompt cache (main)` 항목에서 메인 대화의 캐시 상태를 확인할 수 있습니다.
- 캐시에 쓰인 TTL은 `claude -p "hello" --output-format json` 응답의 `usage.cache_creation`에서 확인할 수 있습니다. 이 테스트를 별도 셸에서 실행할 때는 먼저 그 셸의 `CLAUDE_CODE_PROMPT_CACHE_TTL`을 원하는 값으로 지정합니다. `ephemeral_1h_input_tokens`와 `ephemeral_5m_input_tokens`가 각 TTL로 쓰인 토큰 수입니다. 테스트는 Claude 요청을 한 번 전송합니다.
- `FORCE_PROMPT_CACHING_5M=1`이 적용된 환경에서는 Claude Code가 5분 TTL을 우선합니다. 클라우드 제공자에 따라 1시간 캐시 지원 범위가 다를 수 있습니다. [Claude Code 공식 프롬프트 캐싱 문서](https://code.claude.com/docs/en/prompt-caching#choose-the-ttl-yourself)

## 업데이트 및 제거

업데이트하려면 GitHub에서 새 버전의 VSIX를 다운로드해 같은 방식으로 설치합니다. 제거하려면 VS Code의 **Extensions**에서 `Claude Cache Sessions`의 톱니바퀴를 열고 **Uninstall**을 선택합니다.

## 소스에서 빌드

Node.js 22.12 이상에서 다음을 실행합니다.

```sh
npm ci
npm run lint
npx --yes @vscode/vsce@4.1.1 package --no-dependencies --skip-license
```
