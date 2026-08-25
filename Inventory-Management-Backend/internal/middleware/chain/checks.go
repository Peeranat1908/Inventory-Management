package chain

import (
    "github.com/gofiber/fiber/v2"
)

// Checker interface for Chain of Responsibility
type Checker interface {
    SetNext(next Checker)
    Check(c *fiber.Ctx, claims map[string]interface{}) error
}

type BaseChecker struct {
    next Checker
}

func (b *BaseChecker) SetNext(next Checker) { b.next = next }
func (b *BaseChecker) nextCheck(c *fiber.Ctx, claims map[string]interface{}) error {
    if b.next != nil {
        return b.next.Check(c, claims)
    }
    return nil
}

// CaptchaChecker placeholder
type CaptchaChecker struct {
    BaseChecker
}

func (h *CaptchaChecker) Check(c *fiber.Ctx, claims map[string]interface{}) error {
    // implement captcha validation if needed
    return h.nextCheck(c, claims)
}

// MFAChecker placeholder
type MFAChecker struct {
    BaseChecker
}

func (h *MFAChecker) Check(c *fiber.Ctx, claims map[string]interface{}) error {
    // implement MFA check (e.g., ensure user passed MFA)
    return h.nextCheck(c, claims)
}

// BuildDefaultChain convenience
func BuildDefaultChain() Checker {
    captcha := &CaptchaChecker{}
    mfa := &MFAChecker{}

    captcha.SetNext(mfa)
    return captcha
}