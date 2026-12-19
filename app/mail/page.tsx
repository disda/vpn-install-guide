import { MailTool } from "@/components/mail-tool";

export default function MailPage() {
  return (
    <>
      <section className="text-hero">
        <p className="eyebrow">
          <span /> 微软邮箱令牌号取件
        </p>
        <h1>
          邮箱取件工具<span>。</span>
        </h1>
        <p>
          粘贴购买的 Outlook / Hotmail 邮箱信息，一键取最新邮件，自动提取 6
          位验证码。账号只存在你的浏览器本地。
        </p>
      </section>
      <MailTool />
      <section className="tfa-usage">
        <h2>使用说明</h2>
        <ol>
          <li>把购买的整行信息粘贴到输入框，格式：邮箱----密码----client_id----refresh_token。</li>
          <li>点「取最新邮件」，验证码会自动提取出来，点一下复制；取过的邮箱会保存在下方，下次直接点收件箱。</li>
          <li>收不到验证码先切到「垃圾箱」再取一次，很多验证邮件会被微软丢进垃圾箱。</li>
          <li>取件失败多半是令牌过期或邮箱被锁，先去微软官网手动登录看状态；内部错误可以多重试几次。</li>
        </ol>
        <p>
          取件服务由小苹果取件（apple.882263.xyz）提供，本站只做转发，令牌不落库、不记录。
        </p>
      </section>
    </>
  );
}
