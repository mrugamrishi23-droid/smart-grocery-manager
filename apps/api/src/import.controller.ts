
import {
  BadRequestException,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
  UnauthorizedException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
import axios from 'axios';
import { memoryStorage } from 'multer';

@Controller('import')
export class ImportController {
  constructor(private db: PrismaService) {}

  private async household(h: any) {
    const token = String(h.authorization || '').replace(
      /^Bearer\s+/i,
      '',
    );

    if (!token) {
      throw new UnauthorizedException();
    }

    const jwt = new JwtService({
      secret:
        process.env.JWT_SECRET ||
        'local-development-secret-change-me',
    });

    const payload = jwt.verify(token);

    const member = await this.db.householdMember.findFirst({
      where: {
        userId: payload.sub,
        householdId: payload.householdId,
      },
    });

    if (!member) {
      throw new UnauthorizedException();
    }

    return payload.householdId as string;
  }

  @Post('receipt')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 8 * 1024 * 1024,
      },
      fileFilter: (_req, file, cb) => {
        const allowedTypes = [
          'image/jpeg',
          'image/png',
          'image/webp',
          'application/pdf',
        ];

        if (allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(
            new BadRequestException(
              'Only JPG, PNG, WEBP and PDF files are accepted',
            ),
            false,
          );
        }
      },
    }),
  )
  async receipt(
    @Headers() h: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Receipt file is required');
    }

    const householdId = await this.household(h);

    const FormData = require('form-data');
    const form = new FormData();

    form.append('file', file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype,
    });

    const parsed = await axios.post(
      `${process.env.INGEST_URL || 'http://localhost:8000'}/ocr/receipt`,
      form,
      {
        headers: form.getHeaders(),
      },
    );

    const imported: Array<{
      item: any;
      lot: any;
      price: any;
    }> = [];

    for (const row of parsed.data.items || []) {
      let item = await this.db.item.findFirst({
        where: {
          householdId,
          name: row.name,
        },
      });

      if (!item) {
        item = await this.db.item.create({
          data: {
            householdId,
            name: row.name,
            defaultUnit: row.unit || 'PIECE',
            category: row.category || 'Other',
          },
        });
      }

      const lot = await this.db.inventoryLot.create({
        data: {
          itemId: item.id,
          qty: Number(row.qty || 1),
          unit: row.unit || item.defaultUnit,
        },
      });

      const price =
        row.price == null
          ? null
          : await this.db.priceHistory.create({
              data: {
                itemId: item.id,
                price: Number(row.price),
                store: row.store || null,
              },
            });

      imported.push({
        item,
        lot,
        price,
      });
    }

    return { imported };
  }

  @Get('barcode/:code')
  async barcode(
    @Headers() h: any,
    @Param('code') code: string,
  ) {
    await this.household(h);

    const result = await axios.get(
      `${process.env.INGEST_URL || 'http://localhost:8000'}/barcode/${encodeURIComponent(code)}`,
    );

    return result.data;
  }
}
