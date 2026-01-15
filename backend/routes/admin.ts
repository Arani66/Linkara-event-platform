import { Router, Request, Response } from 'express'
import db from '../db'
import jwt from 'jsonwebtoken'
import { sendApprovalEmail, sendRejectionEmail } from '../email'

const router = Router()
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'

// Middleware to verify admin
async function verifyAdmin(req: Request, res: Response, next: Function) {
  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ error: 'No token provided' })

  const token = authHeader.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'No token provided' })

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string }
    const result = await db.query('SELECT is_admin FROM users WHERE id = $1', [decoded.userId])
    const user = result.rows[0]
    
    if (!user || !user.is_admin) {
      return res.status(403).json({ error: 'Admin access required' })
    }

    req.body._adminId = decoded.userId
    next()
  } catch (err) {
    console.error(err)
    return res.status(401).json({ error: 'Invalid token' })
  }
}

// Get all pending approval requests
router.get('/approval-requests', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const result = await db.query(
      `SELECT 
        ar.id, 
        ar.user_id, 
        ar.requested_role, 
        ar.company_name, 
        ar.club_name, 
        ar.proof_of_community, 
        ar.psychographic,
        ar.interests,
        ar.status, 
        ar.created_at,
        u.email,
        u.first_name
      FROM approval_requests ar
      JOIN users u ON ar.user_id = u.id
      WHERE ar.status = 'pending'
      ORDER BY ar.created_at DESC`
    )
    return res.json({ requests: result.rows })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Approve a request
router.post('/approval-requests/:id/approve', verifyAdmin, async (req: Request, res: Response) => {
  const requestId = parseInt(req.params.id)
  const adminId = req.body._adminId

  try {
    // Get the approval request
    const requestResult = await db.query(
      'SELECT * FROM approval_requests WHERE id = $1 AND status = $2',
      [requestId, 'pending']
    )
    
    if (requestResult.rows.length === 0) {
      return res.status(404).json({ error: 'Request not found or already processed' })
    }

    const request = requestResult.rows[0]

    // Get user details for email
    const userResult = await db.query(
      'SELECT email, first_name FROM users WHERE id = $1',
      [request.user_id]
    )
    const user = userResult.rows[0]

    // Update user with approved role
    await db.query(
      `UPDATE users 
       SET role = $1, 
           is_approved = true,
           company_name = $2,
           club_name = $3
       WHERE id = $4`,
      [request.requested_role, request.company_name, request.club_name, request.user_id]
    )

    // Update approval request status
    await db.query(
      `UPDATE approval_requests 
       SET status = 'approved', 
           reviewed_at = NOW(), 
           reviewed_by = $1 
       WHERE id = $2`,
      [adminId, requestId]
    )

    // Send approval email
    await sendApprovalEmail(user.email, user.first_name, request.requested_role)

    return res.json({ message: 'Request approved successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// Reject a request
router.post('/approval-requests/:id/reject', verifyAdmin, async (req: Request, res: Response) => {
  const requestId = parseInt(req.params.id)
  const adminId = req.body._adminId

  try {
    // Get request details before updating
    const requestResult = await db.query(
      'SELECT * FROM approval_requests WHERE id = $1 AND status = $2',
      [requestId, 'pending']
    )

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ error: 'Request not found or already processed' })
    }

    const request = requestResult.rows[0]

    // Get user details for email
    const userResult = await db.query(
      'SELECT email, first_name FROM users WHERE id = $1',
      [request.user_id]
    )
    const user = userResult.rows[0]

    // Update approval request status
    await db.query(
      `UPDATE approval_requests 
       SET status = 'rejected', 
           reviewed_at = NOW(), 
           reviewed_by = $1 
       WHERE id = $2`,
      [adminId, requestId]
    )

    // Send rejection email
    await sendRejectionEmail(user.email, user.first_name, request.requested_role)

    return res.json({ message: 'Request rejected successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
